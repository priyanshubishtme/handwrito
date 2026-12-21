// Shared site behavior: accessible navigation everywhere, with motion on Home only.
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nav = $('.nav');
  const navLinks = $('#nav-links');
  const menuToggle = $('#menu-toggle');
  const path = window.location.pathname.toLowerCase();
  const featureFolder = /\/(write|journey|workbooks|templates|scan)\/?$/.test(path);
  const prefix = featureFolder ? '../' : '';

  // Give all older pages the same six links while keeping newer folder pages' paths intact.
  const sections = [
    ['Home', 'index.html', 'home'],
    ['Write', 'write/', 'write'],
    ['Journey', 'journey/', 'journey'],
    ['Workbooks', 'workbooks/', 'workbooks'],
    ['Templates', 'templates/', 'templates'],
    ['Scan', 'scan/', 'scan']
  ];
  if (navLinks) {
    const currentAnchors = [...navLinks.querySelectorAll('a')];
    const currentLabels = currentAnchors.map(link => link.textContent.trim().toLowerCase());
    const needsPageKeys = currentAnchors.some(link => !link.dataset.page);
    if (needsPageKeys || sections.some(([label]) => !currentLabels.includes(label.toLowerCase()))) {
      navLinks.replaceChildren(...sections.map(([label, href, key]) => {
        const link = document.createElement('a');
        link.href = `${prefix}${href}`;
        link.dataset.page = key;
        link.textContent = label;
        return link;
      }));
    }
  }

  let pageKey = 'home';
  if (/\/journey(?:\/|$)/.test(path)) pageKey = 'journey';
  else if (/\/workbooks(?:\/|$)/.test(path)) pageKey = 'workbooks';
  else if (/\/write(?:\/|$)/.test(path) || path.endsWith('/studio.html') || path.endsWith('/letter.html')) pageKey = 'write';
  else if (/\/templates(?:\/|$)/.test(path) || path.endsWith('/templates.html')) pageKey = 'templates';
  else if (/\/scan(?:\/|$)/.test(path) || path.endsWith('/ocr.html')) pageKey = 'scan';
  else if (path.endsWith('/practice.html')) pageKey = 'journey';
  $$('.nav-links a[data-page]').forEach(link => {
    if (link.dataset.page === pageKey) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const cta = $('.nav-cta');
  if (cta) {
    cta.href = `${prefix}journey/`;
    const textNode = [...cta.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (textNode) textNode.textContent = 'Start your journey ';
    else cta.prepend(document.createTextNode('Start your journey '));
  }

  if (nav && menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('nav-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    navLinks.addEventListener('click', event => {
      if (!event.target.closest('a')) return;
      nav.classList.remove('nav-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  }

  const homePage = Boolean($('#home'));
  if (!homePage) return;
  document.documentElement.classList.add('js-ready');

  function setupReveals() {
    const reveals = $$('[data-reveal]');
    const paths = $$('.hero-script path, .drawn-word path');
    if (reducedMotion.matches) {
      reveals.forEach(element => element.classList.add('is-visible'));
      paths.forEach(pathElement => { pathElement.style.strokeDashoffset = '0'; });
      return;
    }

    if (window.gsap && window.ScrollTrigger) {
      const { gsap, ScrollTrigger } = window;
      gsap.registerPlugin(ScrollTrigger);
      reveals.forEach(element => gsap.fromTo(element, { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1, y: 0, duration: .72, ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true }
      }));
      paths.forEach(pathElement => {
        const length = pathElement.getTotalLength();
        pathElement.style.strokeDasharray = String(length);
        pathElement.style.strokeDashoffset = String(length);
        gsap.to(pathElement, { strokeDashoffset: 0, duration: 2, ease: 'none', scrollTrigger: { trigger: pathElement, start: 'top 82%', once: true } });
      });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      reveals.forEach(element => element.classList.add('is-visible'));
      paths.forEach(pathElement => { pathElement.style.strokeDashoffset = '0'; });
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      const pathElement = entry.target.matches('path') ? entry.target : entry.target.querySelector('.hero-script path, .drawn-word path');
      if (pathElement) pathElement.style.strokeDashoffset = '0';
      observer.unobserve(entry.target);
    }), { threshold: .12 });
    reveals.forEach(element => observer.observe(element));
    paths.forEach(pathElement => observer.observe(pathElement));
  }

  const clamp01 = value => Math.max(0, Math.min(1, value));
  function scrollProgress(element, throughPageEnd = false) {
    if (!element) return 0;
    const start = element.getBoundingClientRect().top + window.scrollY;
    const pageEnd = document.documentElement.scrollHeight - window.innerHeight;
    const distance = throughPageEnd ? Math.max(1, pageEnd - start) : Math.max(1, element.offsetHeight);
    return clamp01((window.scrollY - start) / distance);
  }

  function setupLandingMotion() {
    const hero = $('#home-hero');
    const home = $('#home');
    const signature = $('#hero-signature');
    const letters = signature ? $$('span', signature) : [];
    const pen = $('#scroll-pen');
    const route = $('#pen-route .pen-trail');
    const desktopMotion = window.matchMedia('(min-width: 701px)');
    let routeLength = 0;
    let frame = 0;
    if (route && !reducedMotion.matches) {
      routeLength = route.getTotalLength();
      route.style.strokeDasharray = `${routeLength} ${routeLength}`;
      route.style.strokeDashoffset = String(routeLength);
    }

    function update() {
      frame = 0;
      if (reducedMotion.matches) {
        if (pen) pen.style.opacity = '0';
        if (route) route.style.strokeDashoffset = '0';
        return;
      }
      const heroProgress = scrollProgress(hero);
      letters.forEach((letter, index) => {
        const outward = (index - (letters.length - 1) / 2) * 13 * heroProgress;
        letter.style.transform = `translate3d(${outward}px, ${115 * heroProgress}px, 0)`;
        letter.style.opacity = String(1 - heroProgress * .48);
      });
      if (!pen || !route || !desktopMotion.matches || !routeLength) return;
      const progress = scrollProgress(home, true);
      const distance = routeLength * progress;
      const point = route.getPointAtLength(distance);
      const ahead = route.getPointAtLength(Math.min(routeLength, distance + 2));
      const previous = route.getPointAtLength(Math.max(0, distance - 2));
      const direction = distance >= routeLength - 2 ? previous : ahead;
      const angle = Math.atan2((direction.y - point.y) * window.innerHeight, (direction.x - point.x) * window.innerWidth) * 180 / Math.PI;
      const x = (point.x / 1000) * window.innerWidth;
      const y = (point.y / 1000) * window.innerHeight;
      const fade = progress < .012 ? 0 : progress > .88 ? Math.max(0, 1 - (progress - .88) / .12) : 1;
      pen.style.opacity = String(fade);
      pen.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle + 180}deg) translate(-7.3%, -50%)`;
      route.style.strokeDashoffset = String(routeLength * (1 - progress));
      route.style.opacity = String(.28 * fade);
    }
    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    desktopMotion.addEventListener('change', scheduleUpdate);
    reducedMotion.addEventListener('change', scheduleUpdate);
    document.fonts?.ready.then(scheduleUpdate);
    update();
  }

  setupReveals();
  setupLandingMotion();
})();
