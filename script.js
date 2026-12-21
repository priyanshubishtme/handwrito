// Shared behavior: active navigation, mobile menu, reveals, and scroll motion.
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

function setCompleteMotion(reveals, paths) {
  reveals.forEach(element => element.classList.add('is-visible'));
  paths.forEach(path => { path.style.strokeDashoffset = '0'; });
}

function setupMotion() {
  const reveals = $$('[data-reveal]');
  const heroPath = $('.hero-script path');
  const drawnPath = $('.drawn-word path');
  const paths = [heroPath, drawnPath].filter(Boolean);
  if (reducedMotion) {
    setCompleteMotion(reveals, paths);
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    reveals.forEach(element => gsap.fromTo(element, { autoAlpha: 0, y: 20 }, {
      autoAlpha: 1,
      y: 0,
      duration: .72,
      ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 88%', toggleActions: 'play none none reverse' }
    }));

    if ($('.hero-art')) {
      gsap.fromTo('.hero-note', { opacity: 0, y: 22, rotate: 1 }, { opacity: 1, y: 0, rotate: -2, duration: 1, ease: 'power2.out' });
      gsap.to('.hero-art', { y: 18, ease: 'none', scrollTrigger: { trigger: '.home-hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    }
    if (heroPath) {
      const length = heroPath.getTotalLength();
      heroPath.style.strokeDasharray = String(length);
      heroPath.style.strokeDashoffset = String(length);
      gsap.to(heroPath, { strokeDashoffset: 0, duration: 2, delay: .55, ease: 'none' });
    }
    if (drawnPath) {
      const length = drawnPath.getTotalLength();
      drawnPath.style.strokeDasharray = String(length);
      drawnPath.style.strokeDashoffset = String(length);
      gsap.to(drawnPath, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.drawn-word', start: 'top 82%', end: 'top 45%', scrub: 1 } });
    }

    const signature = $('#hero-signature');
    if (signature) {
      const letters = $$('span', signature);
      gsap.to(letters, {
        y: 115,
        x: index => (index - (letters.length - 1) / 2) * 12,
        opacity: .48,
        ease: 'none',
        stagger: .035,
        scrollTrigger: { trigger: '.home-hero', start: 'top top', end: 'bottom top', scrub: 1 }
      });
    }

    const pen = $('#scroll-pen');
    const route = $('.pen-route path');
    if (pen && route && window.innerWidth > 700) {
      const routeLength = route.getTotalLength();
      const updatePen = progress => {
        const distance = routeLength * progress;
        const point = route.getPointAtLength(distance);
        const ahead = route.getPointAtLength(Math.min(routeLength, distance + 2));
        const angle = Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180 / Math.PI;
        const x = (point.x / 1000) * window.innerWidth;
        const y = (point.y / 1000) * window.innerHeight;
        const opacity = progress > .78 ? Math.max(0, 1 - (progress - .78) / .22) : 1;
        const scale = .86 + .18 * Math.sin(progress * Math.PI);
        pen.style.opacity = String(opacity);
        pen.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg) scale(${scale}) translate(-92%, -50%)`;
      };
      window.ScrollTrigger.create({
        trigger: '#home',
        start: 'top top',
        end: 'bottom bottom',
        scrub: .8,
        onUpdate: instance => updatePen(instance.progress),
        onRefresh: instance => updatePen(instance.progress)
      });
      window.addEventListener('resize', () => window.ScrollTrigger.refresh(), { passive: true });
    }
    return;
  }

  if (!('IntersectionObserver' in window)) {
    setCompleteMotion(reveals, paths);
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    if (entry.target.matches('.drawn-word')) entry.target.querySelector('path').style.strokeDashoffset = '0';
    observer.unobserve(entry.target);
  }), { threshold: .12 });
  reveals.forEach(element => observer.observe(element));
  if (drawnPath) observer.observe($('.drawn-word'));
  if (heroPath) heroPath.style.strokeDashoffset = '0';
}
setupMotion();
