// Trace one continuous path in document coordinates. Both ink and nib use
// the same distance along it, including after reverse scrolling or a jump.
(() => {
  const pen = document.querySelector('.travelling-pen');
  const original = document.querySelector('.fountain');
  const logo = document.querySelector('.site-end .brand');
  const path = document.querySelector('.ink-trail path');
  const tools = document.querySelector('.toolbox');
  const demo = document.querySelector('.home-demo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!pen || !original || !logo || !path || !tools || !demo) return;

  // The nib is at the bottom centre of the pen.svg viewBox.
  const rad = Math.PI / 180;
  const ratio = 52 / 490;
  let frame;
  let dirty = true;
  let route;

  function measure() {
    const width = document.documentElement.clientWidth;
    const bounds = original.getBoundingClientRect();
    const height = Math.min(original.offsetHeight, original.offsetWidth / ratio);
    const x = bounds.left + bounds.width / 2 - Math.sin(24 * rad) * height / 2;
    const y = bounds.top + scrollY + bounds.height / 2 + Math.cos(24 * rad) * height / 2;
    const shelf = tools.getBoundingClientRect().top + scrollY;
    const preview = demo.getBoundingClientRect().top + scrollY;
    const footer = logo.getBoundingClientRect();
    const baseline = footer.top + scrollY - 16;
    const finish = footer.left + 16;
    const margin = Math.min(72, Math.max(10, footer.left * .57));
    const right = width - margin;
    const loop = Math.min(36, margin * .66);
    const flourish = Math.min(64, width * .1);

    // Keep ink in the margins beside buttons and fields. Use the open space
    // between sections for wider turns and a small loop by the footer.
    path.setAttribute('d', [
      `M ${x} ${y}`,
      `C ${x-34} ${y+44} ${right} ${shelf-68} ${right} ${shelf+12}`,
      `C ${right} ${shelf+78} ${right-loop} ${shelf+106} ${right-loop} ${shelf+76}`,
      `S ${right+loop} ${shelf+60} ${right} ${shelf+145}`,
      `C ${right-loop} ${shelf+210} ${right+loop} ${preview-75} ${right} ${preview-22}`,
      `C ${right-18} ${preview+32} ${right-flourish} ${preview+28} ${right-flourish} ${preview}`,
      `S ${right+loop} ${preview-25} ${right} ${preview+86}`,
      `C ${right-loop} ${preview+190} ${right+loop} ${baseline-150} ${right} ${baseline-64}`,
      `C ${right-30} ${baseline+24} ${width*.62} ${baseline-52} ${width*.44} ${baseline-18}`,
      `C ${width*.27} ${baseline+10} ${finish+55} ${baseline-5} ${finish+68} ${baseline-26}`,
      `S ${finish+120} ${baseline+9} ${finish} ${baseline}`
    ].join(' '));
    const length = path.getTotalLength();
    path.style.strokeDasharray = length + ' ' + length;
    const start = Math.max(0, y - innerHeight * .83);
    const end = document.documentElement.scrollHeight - innerHeight;
    // Long horizontal strokes would send the pen below the viewport if we
    // mapped scroll to raw path length. Weight travel by vertical position,
    // reserving a little time for loops and the horizontal signature.
    const timing = [0];
    const steps = 240;
    const weight = Math.min(.12, innerHeight * .075 / Math.max(1, baseline - y));
    let furthest = 0;
    for (let i = 1; i <= steps; i++) {
      const point = path.getPointAtLength(length * i / steps);
      furthest = Math.max(furthest, Math.min(1, (point.y - y) / (baseline - y)));
      timing.push(furthest * (1 - weight) + weight * i / steps);
    }
    timing[steps] = 1;
    route = { length, start, end, height, width, timing };
    dirty = false;
  }

  function draw() {
    frame = null;
    if (reduced.matches) {
      pen.style.display = 'none';
      path.style.visibility = 'hidden';
      original.style.visibility = '';
      return;
    }
    if (dirty) measure();
    const { length, start, end, height, width, timing } = route;
    const progress = end > start
      ? Math.min(1, (scrollY - start) / (end - start))
      : 0;
    const moving = progress > 0;
    original.style.visibility = moving ? 'hidden' : '';
    pen.style.display = moving ? 'block' : 'none';
    path.style.visibility = moving ? 'visible' : 'hidden';
    if (!moving) return;

    const index = timing.findIndex(value => value >= progress);
    const previous = timing[index - 1];
    const fraction = (progress - previous) / (timing[index] - previous);
    const distance = length * (index - 1 + fraction) / (timing.length - 1);
    const nib = path.getPointAtLength(distance);
    path.style.strokeDashoffset = length - distance;
    path.setAttribute('transform', 'translate(0 ' + -scrollY + ')');

    const shrink = Math.min(1, progress * 6);
    const small = Math.min(150, width * .26);
    const size = height + (small - height) * shrink;
    // Lean inwards when the page margin is too narrow for the barrel.
    const narrow = width <= 900;
    const middle = narrow ? -15 : 24;
    const initial = 24 + (middle - 24) * shrink;
    const finish = Math.max(0, (progress - .96) / .04);
    const tilt = initial + (24 - initial) * finish + Math.sin(progress * 18) * 6;
    const room = width - nib.x - size * ratio / 2 - 2;
    const angle = Math.min(tilt, Math.asin(Math.min(1, Math.max(0, room / size))) / rad);
    pen.style.width = size * ratio + 'px';
    pen.style.height = size + 'px';
    pen.style.transform = `translate3d(${nib.x - size * ratio / 2}px, ${nib.y - scrollY - size}px, 0) rotate(${angle}deg)`;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    dirty = true;
    schedule();
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', resize);
  reduced.addEventListener('change', schedule);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resize);
    for (const item of [document.body, tools, demo, original]) {
      observer.observe(item);
    }
  }
  // Mobile browsers can change their visible area when the address bar
  // collapses or the keyboard opens while editing a practice sentence.
  window.visualViewport?.addEventListener('resize', resize);
  document.fonts.ready.then(resize);
  addEventListener('pageshow', resize);
  resize();
})();
