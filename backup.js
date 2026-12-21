/* Local progress and compressed practice photos backup for Inkback. */
(() => {
  'use strict';

  const databaseName = 'inkback-media-v1';
  const storeName = 'media';
  const formatName = 'inkback-backup';
  let databasePromise;

  function openDatabase() {
    if (databasePromise) return databasePromise;
    databasePromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('This browser does not support private photo storage.'));
        return;
      }
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(storeName)) database.createObjectStore(storeName);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open private photo storage.'));
      request.onblocked = () => reject(new Error('Photo storage is busy in another tab. Close the other Inkback tab and try again.'));
    }).catch(error => {
      databasePromise = null;
      throw error;
    });
    return databasePromise;
  }

  function storeRequest(mode, action) {
    return openDatabase().then(database => new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      let request;
      try {
        request = action(store);
      } catch (error) {
        reject(error);
        return;
      }
      transaction.oncomplete = () => resolve(request ? request.result : undefined);
      transaction.onerror = () => reject(transaction.error || new Error('Photo storage could not finish.'));
      transaction.onabort = () => reject(transaction.error || new Error('Photo storage was interrupted.'));
    }));
  }

  // Journey stores already-compressed Blob copies with stable names, so backup can include them.
  window.InkbackMedia = Object.freeze({
    save(key, blob) {
      if (typeof key !== 'string' || !key || !(blob instanceof Blob)) return Promise.reject(new TypeError('A photo key and image file are required.'));
      return storeRequest('readwrite', store => store.put(blob, key));
    },
    load(key) {
      return storeRequest('readonly', store => store.get(key));
    },
    remove(key) {
      return storeRequest('readwrite', store => store.delete(key));
    },
    list() {
      return storeRequest('readonly', store => store.getAllKeys());
    }
  });

  const bytesToBase64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('A stored photo could not be prepared for backup.'));
    reader.readAsDataURL(blob);
  });

  function base64ToBlob(base64, mimeType) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
  }

  function downloadJson(value) {
    const blob = new Blob([JSON.stringify(value)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inkback-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportBackup(status) {
    status.textContent = 'Gathering local progress and photos…';
    try {
      const storage = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key !== null && key.startsWith('inkback')) storage.push([key, localStorage.getItem(key)]);
      }
      const media = [];
      try {
        const keys = await window.InkbackMedia.list();
        for (const key of keys) {
          const blob = await window.InkbackMedia.load(key);
          if (blob instanceof Blob) media.push({ key: String(key), type: blob.type, data: await bytesToBase64(blob) });
        }
      } catch (error) {
        status.textContent = 'Photo backup is unavailable in this browser. Progress was still exported.';
      }
      downloadJson({ format: formatName, version: 1, createdAt: new Date().toISOString(), storage, media });
      status.textContent = `${storage.length} local items and ${media.length} photo${media.length === 1 ? '' : 's'} exported. Keep this file somewhere safe.`;
    } catch (error) {
      status.textContent = error.message || 'Could not export your backup. Check browser storage and try again.';
    }
  }

  async function importBackup(file, status) {
    if (!file) return;
    if (file.size > 120 * 1024 * 1024) {
      status.textContent = 'This backup is larger than 120 MB. Choose a smaller backup file.';
      return;
    }
    try {
      const backup = JSON.parse(await file.text());
      if (!backup || backup.format !== formatName || backup.version !== 1 || !Array.isArray(backup.storage) || !Array.isArray(backup.media)) {
        throw new Error('That file is not a supported Inkback backup. Nothing was changed.');
      }
      const safeStorage = backup.storage.filter(item => Array.isArray(item) && typeof item[0] === 'string' && item[0].startsWith('inkback') && typeof item[1] === 'string');
      const safeMedia = backup.media.filter(item => item && typeof item.key === 'string' && typeof item.data === 'string');
      if (!window.confirm(`Restore ${safeStorage.length} local items and ${safeMedia.length} photo${safeMedia.length === 1 ? '' : 's'}? Existing Inkback items with the same names will be replaced.`)) return;

      let restoredItems = 0;
      for (const [key, value] of safeStorage) {
        localStorage.setItem(key, value);
        restoredItems += 1;
      }
      let restoredPhotos = 0;
      let photoError = '';
      for (const item of safeMedia) {
        try {
          await window.InkbackMedia.save(item.key, base64ToBlob(item.data, item.type));
          restoredPhotos += 1;
        } catch (error) {
          photoError = ' Photo restore is unavailable in this browser.';
          break;
        }
      }
      status.textContent = `${restoredItems} local items and ${restoredPhotos} photo${restoredPhotos === 1 ? '' : 's'} restored.${photoError} Refreshing this page…`;
      document.dispatchEvent(new CustomEvent('backup:restored'));
      window.setTimeout(() => window.location.reload(), 650);
    } catch (error) {
      status.textContent = error instanceof SyntaxError ? 'This file is not valid JSON. Choose an Inkback backup and try again.' : (error.message || 'Could not restore this backup. Nothing was changed.');
    }
  }

  function makeBackupPanel() {
    const existing = document.querySelector('[data-backup-controls]');
    let panel;
    let status;
    let exportButton;
    let fileInput;
    let restoreButton;

    if (existing) {
      panel = existing;
      status = panel.querySelector('[data-backup-status]');
      if (!status) {
        status = document.createElement('p');
        status.dataset.backupStatus = '';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        panel.append(status);
      }
      exportButton = panel.querySelector('[data-backup-export]');
      fileInput = panel.querySelector('[data-backup-import]');
      restoreButton = panel.querySelector('[data-backup-restore]');
    } else {
      const footer = document.querySelector('footer');
      if (!footer) return;
      panel = document.createElement('details');
      panel.className = 'inkback-backup';
      panel.innerHTML = '<summary>Your data &amp; backup</summary><div class="inkback-backup-panel"><p>Inkback has no account or sign-in. Practice progress, dates, self-checks, reflection notes, and saved design drafts are kept in this browser. Compressed Journey photos use this browser’s private photo store.</p><p>Export a JSON backup before clearing browser data or moving to another device. Importing asks first, restores the backup’s Inkback records, and replaces matching saved items. Backup files are not encrypted, so keep them somewhere private.</p><button type="button" class="inkback-backup-export">Export backup</button><label for="inkback-backup-file">Import a backup</label><input id="inkback-backup-file" type="file" accept="application/json,.json"><p class="inkback-backup-status" role="status" aria-live="polite">No account needed. Text, notes, settings, drafts, and saved Journey photos stay on this device unless you export a backup.</p></div>';
      footer.insertAdjacentElement('beforebegin', panel);
      status = panel.querySelector('.inkback-backup-status');
      exportButton = panel.querySelector('.inkback-backup-export');
      fileInput = panel.querySelector('input[type="file"]');
    }

    if (exportButton) exportButton.addEventListener('click', () => exportBackup(status));
    if (restoreButton && fileInput) {
      restoreButton.addEventListener('click', () => {
        if (!fileInput.files[0]) status.textContent = 'Choose an Inkback backup file first.';
        else importBackup(fileInput.files[0], status);
      });
    } else if (fileInput) {
      fileInput.addEventListener('change', () => importBackup(fileInput.files[0], status));
    }
  }

  function addPanelStyles() {
    if (document.getElementById('inkback-backup-styles')) return;
    const style = document.createElement('style');
    style.id = 'inkback-backup-styles';
    style.textContent = `
      .inkback-backup:not([data-backup-controls]){position:relative;z-index:5;width:min(1280px,calc(100% - 48px));margin:22px auto 12px;color:#141210;font:16px/1.55 'DM Sans',Arial,sans-serif}
      .inkback-backup summary{width:max-content;max-width:100%;padding:10px 15px;border:1px solid rgba(20,18,16,.25);background:#F2B826;cursor:pointer;font-weight:700}
      .inkback-backup-panel{max-width:450px;padding:17px;border:1px solid rgba(20,18,16,.2);border-top:0;background:#FBF8EF;box-shadow:0 10px 22px rgba(20,18,16,.08)}
      .inkback-backup-panel p{margin:0 0 12px;font-size:15px}.inkback-backup-panel button{min-height:42px;margin:0 10px 12px 0;padding:8px 14px;border:0;background:#1C2F6B;color:#fff;font:inherit;font-weight:700;cursor:pointer}
      .inkback-backup-panel label{display:block;margin:4px 0 6px;font-weight:700}.inkback-backup-panel input{max-width:100%;font:inherit}.inkback-backup-status{margin-top:12px!important;color:#575247;font-size:14px!important}
      @media(max-width:600px){.inkback-backup:not([data-backup-controls]){width:calc(100% - 32px)}}
    `;
    document.head.append(style);
  }

  document.addEventListener('DOMContentLoaded', () => {
    addPanelStyles();
    makeBackupPanel();
  });
})();
