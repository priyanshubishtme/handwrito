// Shared behavior: active navigation, mobile menu, and page-level motion.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');

const currentPage = location.pathname.split('/').pop() || 'index.html';
const pageNames = { 'index.html': 'home', 'studio.html': 'studio', 'letter.html': 'letter', 'tools.html': 'tools', 'ocr.html': 'tools', 'templates.html': 'tools' };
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

function setupMotion() {
  const reveals = $$('[data-reveal]');
  const drawnPath = $('.drawn-word path');
  if (reducedMotion) {
    reveals.forEach(element => element.classList.add('is-visible'));
    if (drawnPath) drawnPath.style.strokeDashoffset = '0';
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    reveals.forEach(element => window.gsap.fromTo(element, { autoAlpha: 0, y: 18 }, {
      autoAlpha: 1,
      y: 0,
      duration: .68,
      ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 88%', toggleActions: 'play none none reverse' }
    }));
    if ($('.hero-art')) {
      window.gsap.fromTo('.hero-note', { opacity: 0, y: 20, rotate: 4 }, { opacity: 1, y: 0, rotate: 1, duration: .9, ease: 'power2.out' });
      window.gsap.to('.hero-art', { y: 22, rotate: 1.5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    }
    if (drawnPath) window.gsap.to(drawnPath, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.drawn-word', start: 'top 82%', end: 'top 45%', scrub: 1 } });
    return;
  }

  if (!('IntersectionObserver' in window)) {
    reveals.forEach(element => element.classList.add('is-visible'));
    if (drawnPath) drawnPath.style.strokeDashoffset = '0';
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  }), { threshold: .12 });
  reveals.forEach(element => observer.observe(element));
  if (drawnPath) observer.observe($('.drawn-word'));
}
setupMotion();
