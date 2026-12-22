// The landing-page sample is only a type preview; Inkback never sends this text anywhere.
(() => {
  'use strict';
  const input = document.getElementById('home-demo-input');
  const style = document.getElementById('home-demo-style');
  const output = document.getElementById('home-demo-output');
  const status = document.getElementById('home-demo-status');
  if (!input || !style || !output || !status) return;

  const makeSheet = document.getElementById('make-sheet');
  makeSheet.addEventListener('click', () => {
    try {
      window.InkbackDrafts.send('workbook', {
        message: input.value.trim(),
        font: style.value,
        source: 'home'
      });
    } catch {
      status.textContent = 'Browser storage is unavailable. Copy your words into Workbooks to continue.';
    }
  });

  function updatePreview() {
    const words = input.value.trim();
    makeSheet.disabled = !words;
    const font = style.value;
    output.textContent = words || 'Your words will find their place here.';
    output.classList.toggle('is-empty', !words);
    output.style.fontFamily = `"${font}", cursive`;
    output.lang = 'en';
    status.textContent = words
      ? 'Print your words with tracing lines in Workbooks.'
      : 'The page is ready when you are. Type a word or sentence above.';
  }

  input.addEventListener('input', updatePreview);
  style.addEventListener('change', updatePreview);
  updatePreview();
})();

// Follow the notebook pen from its nib to the footer wordmark.
(() => {
  const pen = document.querySelector('.travelling-pen');
  const original = document.querySelector('.fountain');
  const logo = document.querySelector('.site-end .brand');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  function position() {
    frame = null;
    const box = original.getBoundingClientRect();
    const end = logo.getBoundingClientRect();
    const start = Math.max(0, box.top + scrollY - innerHeight * .44);
    const distance = document.documentElement.scrollHeight - innerHeight - start;
    const t = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, distance)));
    const moving = t > 0 && !reduced.matches;
    original.style.visibility = moving ? 'hidden' : '';
    pen.style.display = moving ? 'block' : 'none';
    if (!moving) return;
    const w = original.offsetWidth;
    const h = original.offsetHeight;
    const shrink = Math.min(1, t * 5);
    const scale = 1 + (Math.min(1, Math.min(innerWidth * .22, 145) / h) - 1) * shrink;
    const x0 = box.left + box.width / 2;
    const y0 = box.top + scrollY - start + box.height / 2;
    const finish = Math.max(0, (t - .75) * 4);
    const edge = innerWidth - w * scale - 28 - 12 * Math.cos(t * 18);
    const x = (x0 + (edge - x0) * shrink) * (1 - finish) + (end.left + 42) * finish;
    const y = (y0 + (innerHeight * (.35 + .19 * Math.sin(t * 10)) - y0) * shrink)
      * (1 - finish) + (end.top - h * scale * .38) * finish;
    pen.style.width = w + 'px';
    pen.style.height = h + 'px';
    pen.style.opacity = String(1 - .23 * Math.sin(t * Math.PI));
    pen.style.transform = `translate3d(${x-w/2}px,${y-h/2}px,0) rotate(${24+15*Math.sin(16*t)}deg) scale(${scale})`;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(position);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  new ResizeObserver(schedule).observe(document.body);
  schedule();
})();

async function showComparison() {
  const section = document.querySelector('#home-comparison');
  try {
    const record = JSON.parse(localStorage.getItem('inkback.journey.v1'));
    const first = 'inkback:journey:v1:photo:day1';
    if (!record?.latestPhotoKey || record.latestPhotoKey === first) return;
    const images = await Promise.all([first, record.latestPhotoKey].map(key => window.InkbackMedia.load(key)));
    if (!images.every(Boolean)) return;
    section.querySelectorAll('img').forEach((img, index) => {
      img.src = URL.createObjectURL(images[index]);
      img.onload = () => URL.revokeObjectURL(img.src);
    });
    section.hidden = false;
  } catch {
    section.hidden = true;
  }
}
addEventListener('pageshow', showComparison);
