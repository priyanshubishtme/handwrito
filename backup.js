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

  const scope = document.querySelector('#scope');
  if (!scope) return;
  const status = document.querySelector('#transfer-status');
  const file = document.querySelector('#backup-file');
  const paste = document.querySelector('#paste');

  function includes(group) {
    return scope.querySelector('[value="' + group + '"]').checked;
  }

  function selected(key) {
    if (!key.startsWith('inkback')) return false;
    if (key === 'inkback.journey.v1') return includes('journey');
    if (key === 'inkback-workbook-maker-v1') return includes('workbooks');
    return includes('other');
  }

  async function inventory() {
    const output = document.querySelector('#inventory');
    try {
      const items = Object.keys(localStorage).filter(selected);
      const photos = includes('photos') ? await window.InkbackMedia.list() : [];
      output.textContent = items.length + ' saved records · ' + photos.length + ' photos';
    } catch {
      output.textContent = 'Some storage is unavailable. Try excluding photos.';
    }
  }

  async function exportBackup(status) {
    status.textContent = 'Gathering local progress and photos…';
    try {
      const storage = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (key !== null && selected(key)) storage.push([key, localStorage.getItem(key)]);
      }
      const media = [];
      try {
        const keys = includes('photos') ? await window.InkbackMedia.list() : [];
        for (const key of keys) {
          const blob = await window.InkbackMedia.load(key);
          if (blob instanceof Blob) media.push({ key: String(key), type: blob.type, data: await bytesToBase64(blob) });
        }
      } catch (error) {
        throw new Error('Could not read photos. Uncheck photos to export the other records.');
      }
      if (!storage.length && !media.length) throw new Error('No saved items match your selection.');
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
      const safeStorage = backup.storage.filter(item => Array.isArray(item) && typeof item[0] === 'string' && selected(item[0]) && typeof item[1] === 'string');
      const safeMedia = backup.media.filter(item => includes('photos') && item && /^inkback:journey:v1:photo:(day1|lesson:[0-9]+)$/.test(item.key) && typeof item.data === 'string' && /^image\/(jpeg|png|webp)$/.test(item.type));
      if (safeMedia.length && !includes('journey')) {
        status.textContent = 'Restoring photos without changing lesson history…';
      }
      if (!safeStorage.length && !safeMedia.length) throw new Error('No matching items in this backup.');
      for (const [key, value] of safeStorage) {
        if (['inkback.journey.v1', 'inkback-workbook-maker-v1'].includes(key)) {
          const parsed = JSON.parse(value);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid record.');
        }
      }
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
      status.textContent = `${restoredItems} local items and ${restoredPhotos} photo${restoredPhotos === 1 ? '' : 's'} restored.${photoError}`;
      document.dispatchEvent(new CustomEvent('backup:restored'));
      document.dispatchEvent(new Event('journey:progress'));
      inventory();
    } catch (error) {
      status.textContent = error instanceof SyntaxError ? 'This file is not valid JSON. Choose an Inkback backup and try again.' : (error.message || 'Could not restore this backup. Nothing was changed.');
    }
  }

  scope.addEventListener('change', inventory);
  file.addEventListener('change', () => { paste.value = ''; });
  paste.addEventListener('input', () => { file.value = ''; });
  document.querySelector('#export').addEventListener('click', () => exportBackup(status));
  document.querySelector('#restore').addEventListener('click', () => {
    const source = paste.value.trim() ? new Blob([paste.value]) : file.files[0];
    if (source) {
      status.textContent = '';
      importBackup(source, status);
    }
    else status.textContent = 'Choose a file or paste a backup first.';
  });
  inventory();
})();
