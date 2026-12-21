// Inkback runs in the page: words, photos, OCR and PNGs stay in this browser.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) document.documentElement.classList.add('no-motion');

// Turn typed words into individual, gently varied handwritten marks.
const studioInput = $('#studio-input');
const studioOutput = $('#studio-output');
const studioDoodle = $('#studio-doodle');
const doodleNames = ['flower', 'rain', 'tea', 'sun', 'bird'];
let selectedStyle = 'neat';

function renderHandwriting(text, target, style = 'neat') {
  target.replaceChildren();
  target.className = target === studioOutput ? `paper-content style-${style}` : `handwriting ${style}`;
  const tokens = text.match(/\S+|\s+/g) || [];
  tokens.forEach((token, index) => {
    if (/^\s+$/.test(token)) {
      target.append(document.createTextNode(token));
      return;
    }
    const word = document.createElement('span');
    word.className = 'paper-word';
    word.textContent = token;
    word.style.setProperty('--tilt', `${(Math.random() * 3.2 - 1.6).toFixed(1)}deg`);
    word.style.setProperty('--lift', `${(Math.random() * 5 - 2.5).toFixed(1)}px`);
    word.style.setProperty('--space', `${(Math.random() * 2.5 + .5).toFixed(1)}px`);
    word.style.animationDelay = `${Math.min(index * 18, 320)}ms`;
    target.append(word);
  });
}

function updateStudio() {
  const text = studioInput.value;
  renderHandwriting(text, studioOutput, selectedStyle);
  const match = doodleNames.find(name => new RegExp(`\\b${name}\\b`, 'i').test(text));
  studioDoodle.replaceChildren();
  if (match) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${match}-drawing`);
    svg.setAttribute('viewBox', match === 'flower' ? '0 0 70 100' : match === 'bird' ? '0 0 80 60' : match === 'tea' ? '0 0 76 72' : match === 'sun' ? '0 0 72 72' : '0 0 76 68');
    svg.append(use);
    studioDoodle.append(svg);
  }
}
studioInput.addEventListener('input', updateStudio);
$$('.style-option').forEach(button => button.addEventListener('click', () => {
  $$('.style-option').forEach(option => { option.classList.remove('active'); option.setAttribute('aria-pressed', 'false'); });
  button.classList.add('active');
  button.setAttribute('aria-pressed', 'true');
  selectedStyle = button.dataset.style;
  updateStudio();
}));
$('#studio-clear').addEventListener('click', () => { studioInput.value = ''; updateStudio(); studioInput.focus(); });
updateStudio();

// Draw the decorative word as an original, single continuous SVG stroke.
const drawingObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add('is-drawn');
}), { threshold: .4 });
$$('.hero-scribble, .drawn-word').forEach(element => drawingObserver.observe(element));

// Reveal the sample letter once, without replaying it on every scroll.
const letterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('is-visible');
    letterObserver.unobserve(entry.target);
  }
}), { threshold: .26 });
$$('.reveal-letter').forEach(element => letterObserver.observe(element));

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('is-revealed');
    revealObserver.unobserve(entry.target);
  }
}), { threshold: .12 });
$$('.reason, .section-heading, .tool-panel, .editor-heading').forEach(element => revealObserver.observe(element));

// The pen follows a small path through the opening sections and then fades.
const pen = $('.floating-pen');
const penSections = ['.hero', '.why', '.studio', '.letter-section'].map(selector => $(selector));
let penFrame = 0;
function updatePen() {
  penFrame = 0;
  if (prefersReducedMotion) { pen.style.opacity = '0'; return; }
  const scrollY = window.scrollY;
  const height = window.innerHeight;
  const width = window.innerWidth;
  const hero = $('.hero');
  const heroWord = $('.hero-word');
  const heroProgress = Math.max(0, Math.min(1, scrollY / Math.max(hero.offsetHeight, 1)));
  heroWord.style.letterSpacing = `${-.1 + heroProgress * .075}em`;
  heroWord.style.transform = `translateY(${heroProgress * 76}px)`;
  if (window.innerWidth < 430) { pen.style.opacity = '0'; return; }
  const tops = penSections.map(section => section.getBoundingClientRect().top + scrollY);
  const end = tops[3] + penSections[3].offsetHeight;
  const path = [
    { y: tops[0] - height * .12, x: width * .75, py: height * .28, r: 24 },
    { y: tops[1], x: width * .12, py: height * .30, r: 62 },
    { y: tops[2], x: width * .78, py: height * .64, r: 12 },
    { y: tops[3], x: width * .17, py: height * .24, r: -56 },
    { y: end - height * .25, x: width * .73, py: height * .7, r: 28 }
  ];
  if (scrollY < path[0].y || scrollY > end) { pen.style.opacity = '0'; return; }
  let next = path.findIndex(point => point.y >= scrollY);
  if (next < 1) next = 1;
  const from = path[next - 1];
  const to = path[next];
  const distance = Math.max(to.y - from.y, 1);
  const t = Math.max(0, Math.min(1, (scrollY - from.y) / distance));
  const x = from.x + (to.x - from.x) * t;
  const y = from.py + (to.py - from.py) * t;
  const rotation = from.r + (to.r - from.r) * t;
  const fade = Math.min(1, (scrollY - path[0].y) / 100, (end - scrollY) / 150);
  pen.style.opacity = String(Math.max(0, fade));
  pen.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
}
function requestPenUpdate() { if (!penFrame) penFrame = requestAnimationFrame(updatePen); }
window.addEventListener('scroll', requestPenUpdate, { passive: true });
window.addEventListener('resize', requestPenUpdate);
requestPenUpdate();

// Keep the editor and its paper preview in sync, without interpreting user HTML.
const letterGreeting = $('#letter-greeting');
const letterBody = $('#letter-body');
const letterSignoff = $('#letter-signoff');
const letterName = $('#letter-name');
const letterDate = $('#letter-date');
const letterPreview = $('#letter-preview');
const photoPreview = $('#letter-photo-preview');
const today = new Date();
letterDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
function displayDate(value) {
  if (!value) return 'A QUIET AFTERNOON';
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase();
}
function updateLetter() {
  letterPreview.replaceChildren();
  [letterGreeting.value, ...letterBody.value.split('\n'), `${letterSignoff.value}${letterName.value ? `\n${letterName.value}` : ''}`].forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text || '\u00a0';
    letterPreview.append(paragraph);
  });
  $('.editor-preview .paper-meta .preview-date').textContent = displayDate(letterDate.value);
}
[letterGreeting, letterBody, letterSignoff, letterName, letterDate].forEach(input => input.addEventListener('input', updateLetter));
updateLetter();

let letterImage = null;
$('#letter-photo').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  const image = new Image();
  image.onload = () => { letterImage = image; photoPreview.replaceChildren(image.cloneNode()); $('#remove-letter-photo').hidden = false; };
  image.src = URL.createObjectURL(file);
});
$('#remove-letter-photo').addEventListener('click', () => {
  letterImage = null;
  $('#letter-photo').value = '';
  photoPreview.replaceChildren();
  $('#remove-letter-photo').hidden = true;
});

function canvasTextLines(context, text, maxWidth) {
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) { lines.push(line); line = word; }
      else line = candidate;
    });
    lines.push(line);
  });
  return lines;
}
function drawRules(context, width, height, startY, step = 80) {
  context.strokeStyle = 'rgba(44,74,143,.13)';
  context.lineWidth = 1;
  for (let y = startY; y < height; y += step) { context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke(); }
}
function roundRect(context, x, y, width, height) {
  context.beginPath();
  context.rect(x, y, width, height);
}
async function ensureFont(font, size, text = 'A little note from you') {
  const loadedFaces = await document.fonts.load(`${size}px "${font}"`, text);
  await document.fonts.ready;
  if (!loadedFaces.length) throw new Error(`The ${font} font has not loaded. Connect to the internet and try again.`);
}
function drawLetterCanvas() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 1080;
  canvas.height = 1350;
  context.fillStyle = '#f4efe5'; context.fillRect(0, 0, canvas.width, canvas.height);
  drawRules(context, canvas.width, canvas.height, 180, 80);
  context.fillStyle = '#767E8C'; context.font = '20px "Courier Prime"';
  context.fillText('A LETTER, FROM YOU', 90, 93);
  context.textAlign = 'right'; context.fillText(displayDate(letterDate.value), 990, 93); context.textAlign = 'left';
  let y = 230;
  if (letterImage) {
    const maxW = 330, maxH = 180, scale = Math.min(maxW / letterImage.width, maxH / letterImage.height);
    context.drawImage(letterImage, 90, y, letterImage.width * scale, letterImage.height * scale);
    y += maxH + 50;
  }
  context.fillStyle = '#273553'; context.font = '46px "Caveat"';
  const paragraphs = [letterGreeting.value, ...letterBody.value.split('\n'), `${letterSignoff.value}\n${letterName.value}`];
  for (const paragraph of paragraphs) {
    if (!paragraph) { y += 27; continue; }
    const lines = canvasTextLines(context, paragraph, 900);
    lines.forEach(line => { context.fillText(line, 90, y); y += 64; });
    y += 10;
  }
  return canvas;
}
$('#download-letter').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  button.firstChild.textContent = 'Preparing your page… ';
  try {
    await ensureFont('Caveat', 46, `${letterGreeting.value} ${letterBody.value}`);
    await ensureFont('Courier Prime', 20);
    const canvas = drawLetterCanvas();
    const link = document.createElement('a');
    link.download = 'inkback-letter.png'; link.href = canvas.toDataURL('image/png'); link.click();
  } catch (error) { console.error(error); alert('The letter could not be prepared. Please try again after the fonts finish loading.'); }
  button.disabled = false;
  button.innerHTML = 'Download this letter <span>↓</span>';
});

// Templates are drawn at their final pixel dimensions, then scaled for preview.
const templateCanvas = $('#template-canvas');
const templateContext = templateCanvas.getContext('2d');
let templateType = 'quote';
let templateImage = null;
function activeTemplateSize() {
  return ({ square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920] })[$('#template-size').value];
}
async function drawTemplate() {
  const [width, height] = activeTemplateSize();
  templateCanvas.width = width;
  templateCanvas.height = height;
  const ctx = templateContext;
  ctx.fillStyle = '#EFE9DD'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(20,28,43,.16)'; ctx.lineWidth = 2; roundRect(ctx, 38, 38, width - 76, height - 76); ctx.stroke();
  const font = $('#template-font').value;
  const text = $('#template-text').value || 'A little thought, kept close.';
  await ensureFont(font, Math.round(width * .09), text);
  await ensureFont('Courier Prime', 20);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#767E8C'; ctx.font = '20px "Courier Prime"';
  const label = ({ quote: 'A THOUGHT TO KEEP', letter: 'A LETTER, FROM YOU', photo: 'A DAY TO REMEMBER', announcement: 'A LITTLE ANNOUNCEMENT' })[templateType];
  ctx.fillText(label, width / 2, height * .12);
  ctx.fillStyle = '#2C4A8F'; ctx.strokeStyle = '#2C4A8F';
  ctx.beginPath(); ctx.moveTo(width * .43, height * .17); ctx.lineTo(width * .57, height * .17); ctx.stroke();
  let textTop = height * .45;
  let maxTextWidth = width * .72;
  if (templateType === 'photo') {
    const photoX = width * .15, photoY = height * .22, photoW = width * .7, photoH = height * .38;
    ctx.strokeStyle = 'rgba(20,28,43,.28)'; ctx.lineWidth = 2; ctx.strokeRect(photoX, photoY, photoW, photoH);
    if (templateImage) {
      const scale = Math.max(photoW / templateImage.width, photoH / templateImage.height);
      const cropW = photoW / scale, cropH = photoH / scale;
      ctx.drawImage(templateImage, (templateImage.width - cropW) / 2, (templateImage.height - cropH) / 2, cropW, cropH, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#767E8C'; ctx.font = '18px "Courier Prime"'; ctx.fillText('A PLACE FOR A PHOTO', width / 2, photoY + photoH / 2);
    }
    textTop = height * .72; maxTextWidth = width * .68;
  } else if (templateType === 'letter') {
    ctx.fillStyle = '#2C4A8F'; ctx.font = `36px "${font}"`; ctx.textAlign = 'left'; ctx.fillText('Dear you,', width * .16, height * .25);
    ctx.textAlign = 'center'; textTop = height * .48; maxTextWidth = width * .66;
  } else if (templateType === 'announcement') {
    ctx.fillStyle = '#2C4A8F'; ctx.font = '20px "Courier Prime"'; ctx.fillText('PLEASE MAKE A NOTE', width / 2, height * .31);
    textTop = height * .52;
  }
  const idealSize = Math.round(width * (templateType === 'photo' ? .067 : .082));
  let fontSize = idealSize;
  ctx.font = `${fontSize}px "${font}"`;
  let lines = canvasTextLines(ctx, text, maxTextWidth);
  while (fontSize > 34 && lines.length * fontSize * 1.35 > height * .37) {
    fontSize -= 3;
    ctx.font = `${fontSize}px "${font}"`;
    lines = canvasTextLines(ctx, text, maxTextWidth);
  }
  ctx.fillStyle = '#273553';
  const lineHeight = fontSize * 1.35;
  const firstY = textTop - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => ctx.fillText(line, width / 2, firstY + index * lineHeight));
  ctx.fillStyle = '#767E8C'; ctx.font = '17px "Courier Prime"'; ctx.fillText('INKBACK  ·  MADE SLOWLY', width / 2, height * .91);
}
let templateDrawTimer;
function scheduleTemplateDraw() { clearTimeout(templateDrawTimer); templateDrawTimer = setTimeout(() => { drawTemplate().catch(console.error); }, 100); }
$$('.template-type').forEach(button => button.addEventListener('click', () => {
  $$('.template-type').forEach(option => { option.classList.remove('active'); option.setAttribute('aria-pressed', 'false'); });
  button.classList.add('active'); button.setAttribute('aria-pressed', 'true'); templateType = button.dataset.template; scheduleTemplateDraw();
}));
$('#template-text').addEventListener('input', scheduleTemplateDraw);
$('#template-size').addEventListener('change', scheduleTemplateDraw);
$('#template-font').addEventListener('change', scheduleTemplateDraw);
$('#template-photo').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) { templateImage = null; scheduleTemplateDraw(); return; }
  const image = new Image();
  image.onload = () => { templateImage = image; scheduleTemplateDraw(); };
  image.src = URL.createObjectURL(file);
});
$('#download-template').addEventListener('click', async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await drawTemplate();
    const link = document.createElement('a');
    link.download = `inkback-${templateType}-${$('#template-size').value}.png`;
    link.href = templateCanvas.toDataURL('image/png');
    link.click();
  } catch (error) { console.error(error); alert('The design could not be downloaded. Please try again after the fonts finish loading.'); }
  button.disabled = false;
});
drawTemplate();

// Load OCR only when requested. Tesseract recognizes the selected image locally.
let ocrLibraryPromise;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!ocrLibraryPromise) ocrLibraryPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('OCR library did not start.'));
    script.onerror = () => reject(new Error('Could not load OCR. Check your internet connection and try again.'));
    document.head.append(script);
  });
  return ocrLibraryPromise;
}
$('#ocr-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  const status = $('#ocr-status');
  status.textContent = 'Preparing OCR in your browser…';
  try {
    const tesseract = await loadTesseract();
    const result = await tesseract.recognize(file, 'eng', { logger: message => {
      if (message.status === 'recognizing text') status.textContent = `Reading your page… ${Math.round(message.progress * 100)}%`;
    } });
    $('#ocr-output').value = result.data.text.trim();
    renderHandwriting($('#ocr-output').value, $('#ocr-preview'), 'neat');
    status.textContent = 'Done. Check the words below; clear printed text works best.';
  } catch (error) {
    console.error(error);
    status.textContent = error.message || 'OCR could not read this image. Try a clearer photo.';
  }
});
$('#ocr-output').addEventListener('input', () => renderHandwriting($('#ocr-output').value, $('#ocr-preview'), 'neat'));
$('#ocr-handwriting').addEventListener('click', () => {
  studioInput.value = $('#ocr-output').value;
  updateStudio();
  $('#playground').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});
