// Inkback's writing tools work in the browser; GSAP only adds optional motion.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');

// Mobile navigation stays small until someone asks to open it.
const nav = $('.nav');
const menuToggle = $('#menu-toggle');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('nav-open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
$('#nav-links').addEventListener('click', event => {
  if (event.target.closest('a')) {
    nav.classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }
});

// Reveal sections with GSAP when available, and a native observer otherwise.
function setupMotion() {
  const reveals = $$('[data-reveal]');
  const drawnPath = $('.drawn-word path');
  if (reducedMotion) {
    reveals.forEach(element => element.classList.add('is-visible'));
    if (drawnPath) drawnPath.style.strokeDashoffset = '0';
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    reveals.forEach(element => {
      gsap.fromTo(element, { autoAlpha: 0, y: 20 }, {
        autoAlpha: 1,
        y: 0,
        duration: .72,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', toggleActions: 'play none none reverse' }
      });
    });
    gsap.fromTo('.hero-note', { opacity: 0, y: 22, rotate: 4 }, { opacity: 1, y: 0, rotate: 1, duration: 1, delay: .1, ease: 'power2.out' });
    gsap.fromTo('.sample-letter-copy p', { autoAlpha: 0, y: 8 }, {
      autoAlpha: 1,
      y: 0,
      duration: .55,
      stagger: .28,
      ease: 'power1.out',
      scrollTrigger: { trigger: '.sample-letter', start: 'top 78%', once: true }
    });
    gsap.to('.hero-art', {
      y: 22,
      rotate: 1.5,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
    if (drawnPath) {
      gsap.to(drawnPath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: { trigger: '.drawn-word', start: 'top 82%', end: 'top 45%', scrub: 1 }
      });
    }
    return;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: .12 });
    reveals.forEach(element => observer.observe(element));
    if (drawnPath) {
      const drawObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          drawObserver.unobserve(entry.target);
        }
      }), { threshold: .35 });
      drawObserver.observe($('.drawn-word'));
    }
  } else {
    reveals.forEach(element => element.classList.add('is-visible'));
    if (drawnPath) drawnPath.style.strokeDashoffset = '0';
  }
}
setupMotion();

// Doodles are local SVG paths, so no illustration service or image request is needed.
const doodlePaths = {
  flower: { viewBox: '0 0 80 100', paths: ['M40 46c0 19-2 34-1 48m0-32c-13-13-26-8-28 2 10 5 20 4 28-2m0 16c12-12 23-12 29-5-6 9-17 12-29 5', 'M37 36c-15 1-18-12-7-15-5-12 8-18 12-6 8-11 19-3 13 7 13 5 7 19-5 15 0 14-14 15-17 2-11 7-22-3-9-10Z'] },
  rain: { viewBox: '0 0 80 70', paths: ['M18 40a13 13 0 0 1 2-25 20 20 0 0 1 38 6 10 10 0 0 1 3 19H18Z', 'm25 49-5 11m20-11-5 11m20-11-5 11'] },
  tea: { viewBox: '0 0 80 75', paths: ['M12 30h44v22a13 13 0 0 1-13 13H25a13 13 0 0 1-13-13Zm44 5h6a9 9 0 0 1 0 18h-7M7 68h65', 'M25 25c-8-8 8-10 1-19m15 19c-8-8 8-10 1-19'] },
  sun: { viewBox: '0 0 72 72', paths: ['M36 23a13 13 0 1 0 0 26 13 13 0 0 0 0-26ZM36 5v10m0 42v10M5 36h10m42 0h10M14 14l7 7m30 30 7 7m0-44-7 7m-30 30-7 7'] },
  bird: { viewBox: '0 0 80 60', paths: ['M10 38c12-23 39-26 54-8l9 1-9 6c-5 11-21 16-35 8l-15 1 8-7c-4 1-8 1-12-1Z', 'M32 36c6-8 13-10 20-9-4 5-7 10-8 16m9-10h.2m10-3 8 1'] }
};
const doodleNames = Object.keys(doodlePaths);
const studioInput = $('#studio-input');
const studioOutput = $('#studio-output');
const studioDoodle = $('#studio-doodle');
let selectedStyle = 'neat';

function renderHandwriting(text, target, style = 'neat') {
  target.replaceChildren();
  target.className = target.id === 'studio-output' ? `paper-content style-${style}` : `handwriting ${style}`;
  target.lang = style === 'hindi' ? 'hi' : 'en';
  const tokens = String(text).match(/\S+|\s+/g) || [];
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
    word.style.setProperty('--space', `${(Math.random() * 2 + .5).toFixed(1)}px`);
    word.style.animationDelay = `${Math.min(index * 14, 260)}ms`;
    target.append(word);
  });
}

function renderDoodle(word) {
  studioDoodle.replaceChildren();
  if (!word) return;
  const drawing = doodlePaths[word];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', drawing.viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  drawing.paths.forEach(data => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', data);
    svg.append(path);
  });
  studioDoodle.append(svg);
}

function updateStudio() {
  const text = studioInput.value;
  renderHandwriting(text, studioOutput, selectedStyle);
  const doodle = doodleNames.find(name => new RegExp(`\\b${name}\\b`, 'i').test(text));
  renderDoodle(doodle);
}
studioInput.addEventListener('input', updateStudio);
$$('.style-option').forEach(button => button.addEventListener('click', () => {
  $$('.style-option').forEach(option => {
    option.classList.remove('active');
    option.setAttribute('aria-pressed', 'false');
  });
  button.classList.add('active');
  button.setAttribute('aria-pressed', 'true');
  selectedStyle = button.dataset.style;
  updateStudio();
}));
$('#studio-clear').addEventListener('click', () => {
  studioInput.value = '';
  updateStudio();
  studioInput.focus();
});
updateStudio();

// Letter form inputs are rendered as text, never as HTML.
const letterGreeting = $('#letter-greeting');
const letterBody = $('#letter-body');
const letterSignoff = $('#letter-signoff');
const letterName = $('#letter-name');
const letterDate = $('#letter-date');
const letterPreview = $('#letter-preview');
const photoPreview = $('#letter-photo-preview');
const photoInput = $('#letter-photo');
let letterImage = null;
let letterImageUrl = '';

function localDateValue(date = new Date()) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function readableDate(value) {
  if (!value) return 'A QUIET AFTERNOON';
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}
function updateLetter() {
  letterPreview.replaceChildren();
  const paragraphs = [letterGreeting.value, ...letterBody.value.split('\n'), letterSignoff.value, letterName.value];
  paragraphs.forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text || '\u00a0';
    letterPreview.append(paragraph);
  });
  $('.preview-date').textContent = readableDate(letterDate.value).toUpperCase();
}
letterDate.value = localDateValue();
[letterGreeting, letterBody, letterSignoff, letterName, letterDate].forEach(field => field.addEventListener('input', updateLetter));
updateLetter();

function clearLetterPhoto() {
  if (letterImageUrl) URL.revokeObjectURL(letterImageUrl);
  letterImageUrl = '';
  letterImage = null;
  photoInput.value = '';
  photoPreview.replaceChildren();
  $('#remove-letter-photo').hidden = true;
}
photoInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (letterImageUrl) URL.revokeObjectURL(letterImageUrl);
  letterImageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    letterImage = image;
    const previewImage = document.createElement('img');
    previewImage.src = letterImageUrl;
    previewImage.alt = 'Photo added to your letter';
    photoPreview.replaceChildren(previewImage);
    $('#remove-letter-photo').hidden = false;
  };
  image.onerror = () => { clearLetterPhoto(); alert('That photo could not be opened. Try a JPG or PNG image.'); };
  image.src = letterImageUrl;
});
$('#remove-letter-photo').addEventListener('click', clearLetterPhoto);

function wrapCanvasText(context, text, maxWidth) {
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      let candidate = line ? `${line} ${word}` : word;
      if (context.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = word;
        candidate = word;
      }
      if (context.measureText(candidate).width <= maxWidth) {
        line = candidate;
        return;
      }
      const letters = Array.from(word);
      line = '';
      letters.forEach(letter => {
        if (line && context.measureText(line + letter).width > maxWidth) {
          lines.push(line);
          line = letter;
        } else line += letter;
      });
    });
    lines.push(line);
  });
  return lines;
}
function drawPaperLines(context, width, height, startY, step = 82) {
  context.strokeStyle = 'rgba(82,111,128,.18)';
  context.lineWidth = 1;
  for (let y = startY; y < height; y += step) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
}
async function loadFont(font, size, text) {
  if (!document.fonts) throw new Error('This browser cannot load fonts for PNG export. Try a recent version of Chrome, Edge, Firefox, or Safari.');
  const faces = await document.fonts.load(`${size}px "${font}"`, text || 'Inkback');
  await document.fonts.ready;
  if (!faces.length) throw new Error(`The ${font} font did not load. Check your internet connection and try again.`);
}

function drawLetterCanvas() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 1080;
  canvas.height = 1920;
  context.fillStyle = '#fffefa';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawPaperLines(context, canvas.width, canvas.height, 176, 82);
  context.fillStyle = '#68747a';
  context.font = '22px "DM Sans"';
  context.fillText('A LETTER, FROM YOU', 88, 88);
  context.textAlign = 'right';
  context.fillText(readableDate(letterDate.value), 992, 88);
  context.textAlign = 'left';
  let startY = 228;
  if (letterImage) {
    const maxWidth = 380;
    const maxHeight = 200;
    const scale = Math.min(maxWidth / letterImage.width, maxHeight / letterImage.height);
    context.drawImage(letterImage, 88, startY, letterImage.width * scale, letterImage.height * scale);
    startY += maxHeight + 42;
  }
  const paragraphs = [letterGreeting.value, ...letterBody.value.split('\n'), letterSignoff.value, letterName.value];
  let fontSize = 52;
  let lineHeight = 70;
  let lines = [];
  while (fontSize >= 34) {
    context.font = `${fontSize}px "Caveat"`;
    lines = paragraphs.flatMap(paragraph => paragraph ? wrapCanvasText(context, paragraph, 900) : ['']);
    lineHeight = fontSize * 1.42;
    if (lines.length * lineHeight <= canvas.height - startY - 130) break;
    fontSize -= 2;
  }
  context.fillStyle = '#263b45';
  context.font = `${fontSize}px "Caveat"`;
  let y = startY;
  lines.forEach(line => {
    if (line) context.fillText(line, 88, y);
    y += line ? lineHeight : lineHeight * .52;
  });
  context.fillStyle = '#68747a';
  context.font = '18px "DM Sans"';
  context.fillText('MADE SLOWLY WITH INKBACK', 88, canvas.height - 60);
  return canvas;
}
$('#download-letter').addEventListener('click', async event => {
  const button = event.currentTarget;
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Preparing your letter…';
  try {
    await loadFont('Caveat', 52, `${letterGreeting.value} ${letterBody.value}`);
    await loadFont('DM Sans', 22, readableDate(letterDate.value));
    const canvas = drawLetterCanvas();
    const link = document.createElement('a');
    link.download = 'inkback-letter.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error(error);
    alert(error.message || 'The letter could not be exported. Please try again.');
  } finally {
    button.disabled = false;
    button.innerHTML = original;
  }
});

// Social post canvas; redraws are versioned to prevent slow fonts racing new edits.
const templateCanvas = $('#template-canvas');
const templateContext = templateCanvas.getContext('2d');
const templateStatus = $('#template-status');
let templateType = 'quote';
let templateImage = null;
let templateImageUrl = '';
let templateVersion = 0;
let templateTimer = 0;
function templateDimensions() {
  return ({ square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920] })[$('#template-size').value];
}
function wrapLimit(context, text, maxWidth) {
  const lines = wrapCanvasText(context, text, maxWidth);
  return lines.length ? lines : [''];
}
async function drawTemplate() {
  const version = ++templateVersion;
  const font = $('#template-font').value;
  const words = $('#template-text').value.trim() || 'A little thought, kept close.';
  const type = templateType;
  const [width, height] = templateDimensions();
  templateStatus.textContent = 'Preparing your preview…';
  await loadFont(font, Math.round(width * .08), words);
  await loadFont('DM Sans', 22, 'A THOUGHT TO KEEP');
  if (version !== templateVersion) return;

  templateCanvas.width = width;
  templateCanvas.height = height;
  const context = templateContext;
  context.fillStyle = '#fffefa';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#d9d2c6';
  context.lineWidth = 3;
  context.strokeRect(38, 38, width - 76, height - 76);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const labels = { quote: 'A THOUGHT TO KEEP', letter: 'A LETTER, FROM YOU', photo: 'A DAY TO REMEMBER', announcement: 'A LITTLE ANNOUNCEMENT' };
  context.fillStyle = '#68747a';
  context.font = '22px "DM Sans"';
  context.fillText(labels[type], width / 2, height * .12, width * .72);
  context.strokeStyle = '#b65f43';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(width * .43, height * .17);
  context.lineTo(width * .57, height * .17);
  context.stroke();

  let textCenter = height * .48;
  let textWidth = width * .72;
  let fontSize = Math.round(width * .085);
  if (type === 'photo') {
    const photoX = width * .14;
    const photoY = height * .21;
    const photoWidth = width * .72;
    const photoHeight = height * .38;
    context.strokeStyle = '#d9d2c6';
    context.lineWidth = 2;
    context.strokeRect(photoX, photoY, photoWidth, photoHeight);
    if (templateImage) {
      const scale = Math.max(photoWidth / templateImage.width, photoHeight / templateImage.height);
      const cropWidth = photoWidth / scale;
      const cropHeight = photoHeight / scale;
      context.drawImage(templateImage, (templateImage.width - cropWidth) / 2, (templateImage.height - cropHeight) / 2, cropWidth, cropHeight, photoX, photoY, photoWidth, photoHeight);
    } else {
      context.fillStyle = '#eee9df';
      context.fillRect(photoX + 3, photoY + 3, photoWidth - 6, photoHeight - 6);
      context.fillStyle = '#68747a';
      context.font = '22px "DM Sans"';
      context.fillText('YOUR PHOTO GOES HERE', width / 2, photoY + photoHeight / 2);
    }
    textCenter = height * .72;
    textWidth = width * .68;
    fontSize = Math.round(width * .07);
  } else if (type === 'letter') {
    context.textAlign = 'left';
    context.fillStyle = '#b65f43';
    context.font = `48px "${font}"`;
    context.fillText('Dear you,', width * .16, height * .26);
    context.textAlign = 'center';
    textCenter = height * .5;
    textWidth = width * .66;
  } else if (type === 'announcement') {
    context.fillStyle = '#b65f43';
    context.font = '22px "DM Sans"';
    context.fillText('PLEASE MAKE A NOTE', width / 2, height * .3);
    textCenter = height * .54;
  }

  const maxTextHeight = height * (type === 'photo' ? .14 : .4);
  let lines = [];
  while (fontSize >= 38) {
    context.font = `${fontSize}px "${font}"`;
    lines = wrapLimit(context, words, textWidth);
    if (lines.length * fontSize * 1.3 <= maxTextHeight) break;
    fontSize -= 2;
  }
  context.font = `${fontSize}px "${font}"`;
  lines = wrapLimit(context, words, textWidth);
  const lineHeight = fontSize * 1.3;
  const maxLines = Math.max(1, Math.floor(maxTextHeight / lineHeight));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, Math.max(0, lines[maxLines - 1].length - 1))}…`;
  }
  context.fillStyle = '#263b45';
  context.textAlign = 'center';
  const firstY = textCenter - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => context.fillText(line, width / 2, firstY + index * lineHeight, textWidth));
  context.fillStyle = '#68747a';
  context.font = '18px "DM Sans"';
  context.fillText('INKBACK · MADE SLOWLY', width / 2, height * .92);
  templateStatus.textContent = `${width} × ${height} preview · ready to download`;
}
function scheduleTemplateDraw() {
  window.clearTimeout(templateTimer);
  templateTimer = window.setTimeout(() => {
    drawTemplate().catch(error => {
      console.error(error);
      templateStatus.textContent = error.message || 'Could not make the preview. Check your connection and try again.';
    });
  }, 120);
}
$$('.template-type').forEach(button => button.addEventListener('click', () => {
  $$('.template-type').forEach(option => {
    option.classList.remove('active');
    option.setAttribute('aria-pressed', 'false');
  });
  button.classList.add('active');
  button.setAttribute('aria-pressed', 'true');
  templateType = button.dataset.template;
  scheduleTemplateDraw();
}));
$('#template-text').addEventListener('input', scheduleTemplateDraw);
$('#template-size').addEventListener('change', scheduleTemplateDraw);
$('#template-font').addEventListener('change', scheduleTemplateDraw);
$('#template-photo').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (templateImageUrl) URL.revokeObjectURL(templateImageUrl);
  templateImageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => { templateImage = image; scheduleTemplateDraw(); };
  image.onerror = () => { templateStatus.textContent = 'That photo could not be opened. Try a JPG or PNG.'; };
  image.src = templateImageUrl;
});
$('#download-template').addEventListener('click', async event => {
  const button = event.currentTarget;
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Preparing PNG…';
  try {
    window.clearTimeout(templateTimer);
    await drawTemplate();
    const link = document.createElement('a');
    link.download = `inkback-${templateType}-${$('#template-size').value}.png`;
    link.href = templateCanvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error(error);
    templateStatus.textContent = error.message || 'The PNG could not be made. Please try again.';
  } finally {
    button.disabled = false;
    button.innerHTML = original;
  }
});
scheduleTemplateDraw();

// Tesseract is downloaded only when someone chooses OCR; the image stays local.
let tesseractPromise;
let ocrRequest = 0;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tesseractPromise) tesseractPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.onload = () => {
      if (window.Tesseract) resolve(window.Tesseract);
      else {
        tesseractPromise = null;
        reject(new Error('OCR did not start. Check your connection and try again.'));
      }
    };
    script.onerror = () => {
      tesseractPromise = null;
      reject(new Error('Could not load OCR. Check your internet connection and try again.'));
    };
    document.head.append(script);
  });
  return tesseractPromise;
}
$('#ocr-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  const request = ++ocrRequest;
  const status = $('#ocr-status');
  const button = $('#ocr-handwriting');
  status.textContent = 'Getting the in-browser reader ready…';
  button.disabled = true;
  try {
    const tesseract = await loadTesseract();
    const result = await tesseract.recognize(file, 'eng', { logger: message => {
      if (request === ocrRequest && message.status === 'recognizing text') {
        status.textContent = `Reading the photo… ${Math.round(message.progress * 100)}%`;
      }
    } });
    if (request !== ocrRequest) return;
    $('#ocr-output').value = result.data.text.trim();
    renderHandwriting($('#ocr-output').value || 'No clear text found. Try another photo.', $('#ocr-preview'), 'neat');
    status.textContent = 'Done. Check the words below; clear printed text works best.';
  } catch (error) {
    if (request === ocrRequest) status.textContent = error.message || 'Could not read that photo. Try a clearer image.';
  } finally {
    if (request === ocrRequest) button.disabled = false;
  }
});
$('#ocr-output').addEventListener('input', () => renderHandwriting($('#ocr-output').value || 'Your words will appear here…', $('#ocr-preview'), 'neat'));
$('#ocr-handwriting').addEventListener('click', () => {
  if (!$('#ocr-output').value.trim()) {
    $('#ocr-status').textContent = 'Choose a photo first, or type words into the box above.';
    return;
  }
  studioInput.value = $('#ocr-output').value;
  selectedStyle = 'neat';
  $$('.style-option').forEach(option => {
    const active = option.dataset.style === selectedStyle;
    option.classList.toggle('active', active);
    option.setAttribute('aria-pressed', String(active));
  });
  updateStudio();
  $('#studio').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
});
