// Type, preview, choose from a shelf of hands, then save the page as a PNG.
const studioInput = document.querySelector('#studio-input');
const studioOutput = document.querySelector('#studio-output');
const studioDoodle = document.querySelector('#studio-doodle');
const styleButtons = [...document.querySelectorAll('.style-option')];
const characterCount = document.querySelector('#studio-char-count');
const downloadButton = document.querySelector('#download-studio');
const exportStatus = document.querySelector('#studio-export-status');
const studioReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fontFamilies = {
  neat: 'Caveat', everyday: 'Patrick Hand', cursive: 'Homemade Apple', hurried: 'Reenie Beanie',
  indie: 'Indie Flower', dancing: 'Dancing Script', architects: 'Architects Daughter',
  gochi: 'Gochi Hand', handlee: 'Handlee', shadows: 'Shadows Into Light', hindi: 'Kalam'
};
let selectedStyle = 'neat';

const doodles = {
  flower: { viewBox: '0 0 80 100', paths: ['M40 46c0 19-2 34-1 48m0-32c-13-13-26-8-28 2 10 5 20 4 28-2m0 16c12-12 23-12 29-5-6 9-17 12-29 5', 'M37 36c-15 1-18-12-7-15-5-12 8-18 12-6 8-11 19-3 13 7 13 5 7 19-5 15 0 14-14 15-17 2-11 7-22-3-9-10Z'] },
  rain: { viewBox: '0 0 80 70', paths: ['M18 40a13 13 0 0 1 2-25 20 20 0 0 1 38 6 10 10 0 0 1 3 19H18Z', 'm25 49-5 11m20-11-5 11m20-11-5 11'] },
  tea: { viewBox: '0 0 80 75', paths: ['M12 30h44v22a13 13 0 0 1-13 13H25a13 13 0 0 1-13-13Zm44 5h6a9 9 0 0 1 0 18h-7M7 68h65', 'M25 25c-8-8 8-10 1-19m15 19c-8-8 8-10 1-19'] },
  sun: { viewBox: '0 0 72 72', paths: ['M36 23a13 13 0 1 0 0 26 13 13 0 0 0 0-26ZM36 5v10m0 42v10M5 36h10m42 0h10M14 14l7 7m30 30 7 7m0-44-7 7m-30 30-7 7'] },
  bird: { viewBox: '0 0 80 60', paths: ['M10 38c12-23 39-26 54-8l9 1-9 6c-5 11-21 16-35 8l-15 1 8-7c-4 1-8 1-12-1Z', 'M32 36c6-8 13-10 20-9-4 5-7 10-8 16m9-10h.2m10-3 8 1'] }
};

function makeDoodle(name) {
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
  return svg;
}
function drawDoodle(text) {
  const name = Object.keys(doodles).find(word => new RegExp(`\\b${word}\\b`, 'i').test(text));
  studioDoodle.replaceChildren();
  if (name) studioDoodle.append(makeDoodle(name));
}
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
    if (!studioReducedMotion) word.style.animationDelay = `${Math.min(index * 14, 240)}ms`;
    studioOutput.append(word);
  });
}
function updateStudio() {
  drawWords(studioInput.value);
  drawDoodle(studioInput.value);
  characterCount.textContent = `${studioInput.value.length} / 500 characters`;
  downloadButton.disabled = !studioInput.value.trim();
}

try {
  const savedWords = sessionStorage.getItem('inkback-studio-draft');
  if (savedWords) {
    studioInput.value = savedWords.slice(0, 500);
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

function wrapCanvasText(context, text, maxWidth) {
  const lines = [];
  const spaceWidth = context.measureText(' ').width;
  text.split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push([]); return; }
    let line = [];
    let lineWidth = 0;
    const finishLine = () => { lines.push(line); line = []; lineWidth = 0; };
    paragraph.split(/\s+/).forEach(word => {
      const wordWidth = context.measureText(word).width;
      if (wordWidth > maxWidth) {
        if (line.length) finishLine();
        let piece = '';
        Array.from(word).forEach(character => {
          if (piece && context.measureText(piece + character).width > maxWidth) {
            line.push({ text: piece, gap: 0 });
            finishLine();
            piece = '';
          }
          piece += character;
        });
        if (piece) line.push({ text: piece, gap: 0 });
        lineWidth = piece ? context.measureText(piece).width : 0;
        return;
      }
      const gap = line.length ? spaceWidth : 0;
      if (line.length && lineWidth + gap + wordWidth > maxWidth) finishLine();
      const actualGap = line.length ? spaceWidth : 0;
      line.push({ text: word, gap: actualGap });
      lineWidth += actualGap + wordWidth;
    });
    lines.push(line);
  });
  return lines;
}
function drawCanvasDoodle(context, text) {
  const name = Object.keys(doodles).find(word => new RegExp(`\\b${word}\\b`, 'i').test(text));
  if (!name || typeof Path2D === 'undefined') return;
  const paths = doodles[name].paths;
  const viewBox = doodles[name].viewBox.split(' ').map(Number);
  const scale = 1.05;
  context.save();
  context.translate(840, 1375);
  context.scale(scale, scale);
  context.strokeStyle = '#2C4A8F';
  context.lineWidth = 1.8;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  paths.forEach(data => {
    context.save();
    context.scale(70 / viewBox[2], 70 / viewBox[3]);
    context.stroke(new Path2D(data));
    context.restore();
  });
  context.restore();
}
function makeStudioCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext('2d');
  context.fillStyle = '#FAF8F2';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = 'rgba(44,74,143,.15)';
  context.lineWidth = 1;
  for (let y = 174; y < canvas.height; y += 76) {
    context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke();
  }
  context.fillStyle = '#767E8C';
  context.font = '20px "Courier Prime"';
  context.fillText('A PAGE OF YOUR OWN', 80, 88);
  context.textAlign = 'right';
  context.fillText('INKBACK', 1000, 88);
  context.textAlign = 'left';

  const font = fontFamilies[selectedStyle] || fontFamilies.neat;
  const fontSize = { cursive: 31, everyday: 45, hurried: 52, hindi: 43, architects: 42, shadows: 43 }[selectedStyle] || 48;
  context.font = `${fontSize}px "${font}"`;
  context.fillStyle = '#141C2B';
  context.textBaseline = 'alphabetic';
  const lines = wrapCanvasText(context, studioInput.value, 920);
  let y = 240;
  const lineHeight = fontSize * 1.55;
  lines.forEach(line => {
    let x = 80;
    line.forEach(token => {
      x += token.gap;
      const tilt = (Math.random() * 2 - 1) * Math.PI / 180;
      context.save();
      context.translate(x, y + (Math.random() * 4 - 2));
      context.rotate(tilt);
      context.fillText(token.text, 0, 0);
      context.restore();
      x += context.measureText(token.text).width;
    });
    y += lineHeight;
  });
  drawCanvasDoodle(context, studioInput.value);
  context.fillStyle = '#2C4A8F';
  context.font = '24px "Caveat"';
  context.textAlign = 'right';
  context.fillText('— inkback', 1000, 1830);
  return canvas;
}

downloadButton.addEventListener('click', async () => {
  if (!studioInput.value.trim()) return;
  const label = downloadButton.innerHTML;
  downloadButton.disabled = true;
  downloadButton.textContent = 'Preparing your page…';
  exportStatus.textContent = 'Loading the selected handwriting for a clear PNG…';
  try {
    const font = fontFamilies[selectedStyle] || fontFamilies.neat;
    const faces = await document.fonts.load(`48px "${font}"`, studioInput.value);
    await Promise.all([document.fonts.ready, document.fonts.load('20px "Courier Prime"', 'A PAGE OF YOUR OWN')]);
    if (!faces.length) throw new Error(`The ${font} font did not load. Check your internet connection and try again.`);
    const link = document.createElement('a');
    link.download = 'inkback-handwriting.png';
    link.href = makeStudioCanvas().toDataURL('image/png');
    link.click();
    exportStatus.textContent = 'Your handwriting page is ready as a PNG. It was made in this browser.';
  } catch (error) {
    exportStatus.textContent = error.message || 'Could not prepare the PNG. Please try again.';
  } finally {
    downloadButton.innerHTML = label;
    updateStudio();
  }
});
updateStudio();
