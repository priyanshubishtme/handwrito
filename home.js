// The landing-page sample is only a type preview; Inkback never sends this text anywhere.
(() => {
  'use strict';
  const input = document.getElementById('home-demo-input');
  const style = document.getElementById('home-demo-style');
  const output = document.getElementById('home-demo-output');
  const status = document.getElementById('home-demo-status');
  if (!input || !style || !output || !status) return;

  function updatePreview() {
    const words = input.value.trim();
    const font = style.value;
    output.textContent = words || 'Your words will find their place here.';
    output.classList.toggle('is-empty', !words);
    output.style.fontFamily = `"${font}", cursive`;
    output.lang = font === 'Kalam' ? 'hi' : 'en';
    status.textContent = words
      ? 'A small preview. The real writing happens on paper.'
      : 'The page is ready when you are. Type a word or sentence above.';
  }

  input.addEventListener('input', updatePreview);
  style.addEventListener('change', updatePreview);
  updatePreview();
})();
