// Shared behavior: navigation, one-time reveals, and the reversible landing-page pen.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');

const currentPage = location.pathname.split('/').pop() || 'index.html';
const pageNames = { 'index.html': 'home', 'studio.html': 'studio', 'letter.html': 'letter', 'practice.html': 'tools', 'tools.html': 'tools', 'ocr.html': 'tools', 'templates.html': 'tools' };
$$('.nav-links a[data-page]').forEach(link => {
  if (link.dataset.page === pageNames[currentPage]) link.setAttribute('aria-current', 'page');
});

const nav = $('.nav');
const menuToggle = $('#menu-toggle');
if (nav && menuToggle) {
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $('#nav-links').addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    nav.classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  });
}

function setupReveals() {
  const reveals = $$('[data-reveal]');
  const paths = $$('.hero-script path, .drawn-word path');
  if (reducedMotion) {
    reveals.forEach(element => element.classList.add('is-visible'));
    paths.forEach(path => { path.style.strokeDashoffset = '0'; });
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    reveals.forEach(element => gsap.fromTo(element, { autoAlpha: 0, y: 20 }, {
      autoAlpha: 1,
      y: 0,
      duration: .72,
      ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true }
    }));

    paths.forEach(path => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 2,
        delay: path.closest('.hero-note') ? .3 : 0,
        ease: 'none',
        scrollTrigger: { trigger: path, start: 'top 82%', once: true }
      });
    });
    return;
  }

  if (!('IntersectionObserver' in window)) {
    reveals.forEach(element => element.classList.add('is-visible'));
    paths.forEach(path => { path.style.strokeDashoffset = '0'; });
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    const path = entry.target.matches('path') ? entry.target : entry.target.querySelector('.hero-script path, .drawn-word path');
    if (path) path.style.strokeDashoffset = '0';
    observer.unobserve(entry.target);
  }), { threshold: .12 });
  reveals.forEach(element => observer.observe(element));
  paths.forEach(path => observer.observe(path));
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
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let routeLength = 0;
  let frame = 0;

  if (route && !reduced.matches) {
    routeLength = route.getTotalLength();
    route.style.strokeDasharray = `${routeLength} ${routeLength}`;
    route.style.strokeDashoffset = String(routeLength);
  }

  function update() {
    frame = 0;
    if (reduced.matches) {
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
    const aheadDistance = Math.min(routeLength, distance + 2);
    const ahead = route.getPointAtLength(aheadDistance);
    const previous = route.getPointAtLength(Math.max(0, distance - 2));
    const direction = distance >= routeLength - 2 ? previous : ahead;
    const dx = (direction.x - point.x) * window.innerWidth;
    const dy = (direction.y - point.y) * window.innerHeight;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const x = (point.x / 1000) * window.innerWidth;
    const y = (point.y / 1000) * window.innerHeight;
    const fade = progress > .88 ? Math.max(0, 1 - (progress - .88) / .12) : 1;
    const scale = .88 + .15 * Math.sin(progress * Math.PI);
    // The nib is at the left end of the SVG pen; anchor it to the drawn route.
    pen.style.opacity = String(fade);
    pen.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle + 180}deg) scale(${scale}) translate(-7.3%, -50%)`;
    route.style.strokeDashoffset = String(routeLength * (1 - progress));
    route.style.opacity = String(.28 * fade);
  }

  function scheduleUpdate() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  desktopMotion.addEventListener('change', scheduleUpdate);
  reduced.addEventListener('change', scheduleUpdate);
  document.fonts?.ready.then(scheduleUpdate);
  update();
}

setupReveals();
setupLandingMotion();
