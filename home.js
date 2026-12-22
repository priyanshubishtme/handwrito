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
