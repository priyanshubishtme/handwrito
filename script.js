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
