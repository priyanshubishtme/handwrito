// Handwriting studio: type a thought, choose a hand, and watch the page update.
const studioInput = document.querySelector('#studio-input');
const studioOutput = document.querySelector('#studio-output');
const studioDoodle = document.querySelector('#studio-doodle');
const styleButtons = [...document.querySelectorAll('.style-option')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let selectedStyle = 'neat';

const doodles = {
  flower: { viewBox: '0 0 80 100', paths: ['M40 46c0 19-2 34-1 48m0-32c-13-13-26-8-28 2 10 5 20 4 28-2m0 16c12-12 23-12 29-5-6 9-17 12-29 5', 'M37 36c-15 1-18-12-7-15-5-12 8-18 12-6 8-11 19-3 13 7 13 5 7 19-5 15 0 14-14 15-17 2-11 7-22-3-9-10Z'] },
  rain: { viewBox: '0 0 80 70', paths: ['M18 40a13 13 0 0 1 2-25 20 20 0 0 1 38 6 10 10 0 0 1 3 19H18Z', 'm25 49-5 11m20-11-5 11m20-11-5 11'] },
  tea: { viewBox: '0 0 80 75', paths: ['M12 30h44v22a13 13 0 0 1-13 13H25a13 13 0 0 1-13-13Zm44 5h6a9 9 0 0 1 0 18h-7M7 68h65', 'M25 25c-8-8 8-10 1-19m15 19c-8-8 8-10 1-19'] },
  sun: { viewBox: '0 0 72 72', paths: ['M36 23a13 13 0 1 0 0 26 13 13 0 0 0 0-26ZM36 5v10m0 42v10M5 36h10m42 0h10M14 14l7 7m30 30 7 7m0-44-7 7m-30 30-7 7'] },
  bird: { viewBox: '0 0 80 60', paths: ['M10 38c12-23 39-26 54-8l9 1-9 6c-5 11-21 16-35 8l-15 1 8-7c-4 1-8 1-12-1Z', 'M32 36c6-8 13-10 20-9-4 5-7 10-8 16m9-10h.2m10-3 8 1'] }
};

function drawWords(text) {
  studioOutput.replaceChildren();
  studioOutput.className = `paper-content style-${selectedStyle}`;
  studioOutput.lang = selectedStyle === 'hindi' ? 'hi' : 'en';
  const tokens = text.match(/\S+|\s+/g) || [];
  tokens.forEach((token, index) => {
    if (/^\s+$/.test(token)) {
      studioOutput.append(document.createTextNode(token));
      return;
    }
    const word = document.createElement('span');
    word.className = 'paper-word';
    word.textContent = token;
    word.style.setProperty('--tilt', `${(Math.random() * 3 - 1.5).toFixed(1)}deg`);
    word.style.setProperty('--lift', `${(Math.random() * 4 - 2).toFixed(1)}px`);
    word.style.setProperty('--space', `${(Math.random() * 2 + .5).toFixed(1)}px`);
    if (!reducedMotion) word.style.animationDelay = `${Math.min(index * 14, 240)}ms`;
    studioOutput.append(word);
  });
}

function drawDoodle(text) {
  const name = Object.keys(doodles).find(word => new RegExp(`\\b${word}\\b`, 'i').test(text));
  studioDoodle.replaceChildren();
  if (!name) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', doodles[name].viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  doodles[name].paths.forEach(data => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', data);
    svg.append(path);
  });
  studioDoodle.append(svg);
}
function updateStudio() {
  drawWords(studioInput.value);
  drawDoodle(studioInput.value);
}

try {
  const savedWords = sessionStorage.getItem('inkback-studio-draft');
  if (savedWords) {
    studioInput.value = savedWords;
    sessionStorage.removeItem('inkback-studio-draft');
  }
} catch (error) {
  console.info('Session draft could not be read in this browser.');
}
studioInput.addEventListener('input', updateStudio);
styleButtons.forEach(button => button.addEventListener('click', () => {
  selectedStyle = button.dataset.style;
  styleButtons.forEach(option => {
    const active = option === button;
    option.classList.toggle('active', active);
    option.setAttribute('aria-pressed', String(active));
  });
  updateStudio();
}));
document.querySelector('#studio-clear').addEventListener('click', () => {
  studioInput.value = '';
  updateStudio();
  studioInput.focus();
});
updateStudio();
