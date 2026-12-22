// Shared site behavior: accessible navigation everywhere, with motion on Home only.
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const nav = $('.nav');
  const navLinks = $('#nav-links');
  const menuToggle = $('#menu-toggle');
  function setMenu(open) {
    nav.classList.toggle('nav-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }

  menuToggle.addEventListener('click', () => {
    const open = !nav.classList.contains('nav-open');
    setMenu(open);
    if (open) navLinks.querySelector('a').focus();
  });

  navLinks.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('nav-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  function closeOutside(event) {
    if (!nav.contains(event.target)) setMenu(false);
  }
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  matchMedia('(max-width: 820px)').addEventListener('change', () => setMenu(false));

  // Drafts cross a single navigation in this tab. Keep personal text out of URLs.
  const root = new URL('.', document.currentScript.src);
  const footer = document.querySelector('.site-end');
  const pageKey = navLinks.querySelector('[aria-current]')?.dataset.page;
  const notes = {
    scan: 'English OCR runs locally. The first scan downloads the reader and language files from jsDelivr.',
    journey: 'Progress and compressed practice photos stay in this browser.',
    write: 'Download your letter before leaving this page.',
    backup: 'Only a previously exported backup can recover cleared site data.'
  };
  if (footer) {
    document.body.id ||= 'page-top';
    footer.innerHTML = `<div class="wrap">
      <a class="brand" href="${root}">Inkback<span>.</span></a>
      <div>
        <a class="backup-link" href="${root}backup/">Export &amp; import your practice <span aria-hidden="true">↗</span></a>
        <p>${notes[pageKey] || 'Export a copy before clearing site data or changing devices.'}</p>
      </div>
      <a href="#${document.body.id}">Back to top ↑</a>
    </div>`;
  }

  const destinations = {
    workbook: {
      key: 'inkback-workbook-draft',
      path: 'workbooks/#workbook-maker',
      limit: 700
    },
    letter: {
      key: 'inkback-write-text-draft',
      path: 'write/',
      limit: 8000
    }
  };

  window.InkbackDrafts = {
    send(tool, draft) {
      const { key, path, limit } = destinations[tool];
      if (draft.message.length > limit) {
        throw new RangeError('Choose up to ' + limit + ' characters to send.');
      }
      sessionStorage.setItem(key, JSON.stringify(draft));
      location.assign(new URL(path, root));
    },

    take(tool) {
      const { key, limit } = destinations[tool];
      try {
        const value = sessionStorage.getItem(key);
        if (!value) return null;
        sessionStorage.removeItem(key);
        const draft = JSON.parse(value);
        if (typeof draft?.message !== 'string' || draft.message.length > limit) return null;
        return draft;
      } catch {
        return null;
      }
    }
  };

  // Resolve against the shared script, including on /write/index.html and project hosts.
  const journey = new URL('journey/', document.currentScript.src);
  function updateJourneyLinks() {
    let completed = new Set();
    try {
      const record = JSON.parse(localStorage.getItem('inkback.journey.v1'));
      for (const entry of record?.completedDays || []) {
        const day = Number(entry?.day ?? entry);
        if (Number.isInteger(day) && day >= 1 && day <= 30) completed.add(day);
      }
    } catch {
      // The journey is still usable with storage disabled.
    }
    const finished = completed.size === 30;
    const label = finished ? 'Review journey' : completed.size ? 'Continue journey' : 'Start your journey';
    for (const link of $$('.nav-cta, [data-journey]')) {
      link.href = new URL(finished ? '#the-journey' : completed.size ? '#lesson' : '', journey);
      link.querySelector('[data-label]').textContent = label;
    }
  }
  updateJourneyLinks();
  window.addEventListener('pageshow', updateJourneyLinks);
  window.addEventListener('storage', updateJourneyLinks);
  document.addEventListener('journey:progress', updateJourneyLinks);
})();
