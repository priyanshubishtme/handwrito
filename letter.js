// Personal letter editor: every sentence comes from you, not a text generator.
const greeting = document.querySelector('#letter-greeting');
const body = document.querySelector('#letter-body');
const signoff = document.querySelector('#letter-signoff');
const sender = document.querySelector('#letter-name');
const dateInput = document.querySelector('#letter-date');
const fontInput = document.querySelector('#letter-font');
const toneInputs = [...document.querySelectorAll('input[name="letter-tone"]')];
const rulingInput = document.querySelector('#letter-ruling');
const alignmentInput = document.querySelector('#letter-alignment');
const photoPositionInput = document.querySelector('#letter-photo-position');
const preview = document.querySelector('#letter-preview');
const previewPaper = document.querySelector('#letter-paper-preview');
const photoInput = document.querySelector('#letter-photo');
const photoPreview = document.querySelector('#letter-photo-preview');
const fontSample = document.querySelector('#letter-font-sample');
const characterCount = document.querySelector('#letter-count');
const downloadButton = document.querySelector('#download-letter');
const status = document.querySelector('#letter-status');

const fontFamilies = {
  neat: 'Caveat', everyday: 'Patrick Hand', indie: 'Indie Flower', dancing: 'Dancing Script',
  architects: 'Architects Daughter', gochi: 'Gochi Hand', handlee: 'Handlee', hurried: 'Reenie Beanie',
  shadows: 'Shadows Into Light', cursive: 'Homemade Apple', hindi: 'Kalam'
};
const paperTones = { warm: '#FAF8F2', cream: '#F4EFE5', sage: '#EDF1E9' };
const maxPhotoSize = 15 * 1024 * 1024;
let letterImage = null;
let photoUrl = '';
let photoRequest = 0;

function todayValue() {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function formatDate(value) {
  if (!value) return '';
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}
function letterHasWords() {
  return Boolean([greeting.value, body.value, signoff.value, sender.value].some(text => text.trim()) || letterImage);
}
function selectedTone() {
  return toneInputs.find(input => input.checked)?.value || 'warm';
}
function updateLetter() {
  const style = fontInput.value;
  const font = fontFamilies[style] || fontFamilies.neat;
  preview.className = `letter-copy handwriting ${style}`;
  previewPaper.className = `editor-preview paper paper-tone-${selectedTone()} paper-lines-${rulingInput.value} letter-align-${alignmentInput.value}`;
  if (photoPositionInput.value === 'end') previewPaper.insertBefore(photoPreview, previewPaper.querySelector('.paper-sign'));
  else previewPaper.insertBefore(photoPreview, preview);
  preview.replaceChildren();

  const paragraphs = [];
  if (greeting.value.trim()) paragraphs.push(greeting.value.trim());
  if (body.value) paragraphs.push(...body.value.split('\n'));
  if (signoff.value.trim()) paragraphs.push(signoff.value.trim());
  if (sender.value.trim()) paragraphs.push(sender.value.trim());
  if (!paragraphs.some(line => line.trim())) {
    const empty = document.createElement('p');
    empty.className = 'preview-empty';
    empty.textContent = letterImage ? 'Your photo is ready. Add words whenever you are.' : 'Your words will appear here.';
    preview.append(empty);
  } else {
    paragraphs.forEach(line => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line || '\u00a0';
      preview.append(paragraph);
    });
  }

  document.querySelector('.preview-date').textContent = formatDate(dateInput.value).toUpperCase();
  fontSample.style.fontFamily = `"${font}", cursive`;
  fontSample.textContent = style === 'hindi' ? 'आपके अपने शब्द।' : 'A note, in your own hand.';
  characterCount.textContent = `${body.value.length} / 1800 characters`;
  downloadButton.disabled = !letterHasWords();
  status.textContent = letterHasWords() ? 'Your letter is only saved when you download it.' : 'Nothing is generated for you. Your letter stays yours.';
}

dateInput.value = todayValue();
[greeting, body, signoff, sender, dateInput, fontInput, rulingInput, alignmentInput, photoPositionInput].forEach(input => input.addEventListener('input', updateLetter));
[fontInput, rulingInput, alignmentInput, photoPositionInput, ...toneInputs].forEach(input => input.addEventListener('change', updateLetter));

function isSupportedPhoto(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase()) || (!file.type && ['jpg', 'jpeg', 'png', 'webp'].includes(extension));
}
photoInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  const thisRequest = ++photoRequest;
  if (!isSupportedPhoto(file)) {
    status.textContent = 'Choose a JPG, PNG, or WEBP photo. Your current letter and photo are unchanged.';
    photoInput.value = '';
    return;
  }
  if (file.size > maxPhotoSize) {
    status.textContent = 'That photo is over 15 MB. Choose a smaller image to keep the page quick.';
    photoInput.value = '';
    return;
  }

  const nextUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    if (thisRequest !== photoRequest) { URL.revokeObjectURL(nextUrl); return; }
    if (image.naturalWidth * image.naturalHeight > 40_000_000) {
      URL.revokeObjectURL(nextUrl);
      status.textContent = 'That photo is too large to preview safely. Resize it and try again.';
      photoInput.value = '';
      return;
    }
    const previousUrl = photoUrl;
    photoUrl = nextUrl;
    letterImage = image;
    const thumbnail = document.createElement('img');
    thumbnail.src = photoUrl;
    thumbnail.alt = `Photo added to your letter: ${file.name}`;
    photoPreview.replaceChildren(thumbnail);
    document.querySelector('#remove-letter-photo').hidden = false;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    updateLetter();
  };
  image.onerror = () => {
    URL.revokeObjectURL(nextUrl);
    if (thisRequest !== photoRequest) return;
    status.textContent = 'That photo could not be opened. Try a JPG, PNG, or WEBP image. Your current photo is unchanged.';
    photoInput.value = '';
  };
  image.src = nextUrl;
});

function removePhoto() {
  photoRequest += 1;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = '';
  letterImage = null;
  photoInput.value = '';
  photoPreview.replaceChildren();
  document.querySelector('#remove-letter-photo').hidden = true;
  updateLetter();
}
document.querySelector('#remove-letter-photo').addEventListener('click', removePhoto);
document.querySelector('#clear-letter').addEventListener('click', () => {
  greeting.value = '';
  body.value = '';
  signoff.value = '';
  sender.value = '';
  dateInput.value = todayValue();
  fontInput.value = 'neat';
  toneInputs.forEach(input => { input.checked = input.value === 'warm'; });
  rulingInput.value = 'ruled';
  alignmentInput.value = 'left';
  photoPositionInput.value = 'top';
  removePhoto();
  greeting.focus();
});

// Wrap long words by character too, so a long URL or name stays on the canvas.
function wrapText(context, text, maxWidth) {
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      const parts = [];
      let part = '';
      Array.from(word).forEach(character => {
        if (part && context.measureText(part + character).width > maxWidth) {
          parts.push(part);
          part = character;
        } else part += character;
      });
      if (part) parts.push(part);
      parts.forEach((piece, index) => {
        const test = line ? `${line}${index === 0 ? ' ' : ''}${piece}` : piece;
        if (line && context.measureText(test).width > maxWidth) {
          lines.push(line);
          line = piece;
        } else line = test;
        if (index < parts.length - 1) { lines.push(line); line = ''; }
      });
    });
    lines.push(line);
  });
  return lines;
}
async function waitForFont(font, text) {
  const faces = await document.fonts.load(`50px "${font}"`, text || 'Dear you');
  await document.fonts.ready;
  if (!faces.length) throw new Error(`The ${font} font did not load. Check your internet connection, then try again.`);
}
function makeLetterCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext('2d');
  context.fillStyle = paperTones[selectedTone()] || paperTones.warm;
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (rulingInput.value !== 'plain') {
    context.strokeStyle = 'rgba(44,74,143,.16)';
    context.lineWidth = 1;
    if (rulingInput.value === 'grid') {
      for (let x = 50; x < canvas.width; x += 42) {
        context.beginPath(); context.moveTo(x, 0); context.lineTo(x, canvas.height); context.stroke();
      }
      for (let y = 50; y < canvas.height; y += 42) {
        context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke();
      }
    } else {
      for (let y = 178; y < canvas.height; y += 82) {
        context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke();
      }
    }
  }
  context.fillStyle = '#767E8C';
  context.font = '22px "Courier Prime"';
  context.fillText('A LETTER, FROM YOU', 88, 90);
  context.textAlign = 'right';
  context.fillText(formatDate(dateInput.value), 992, 90);
  context.textAlign = 'left';

  let startY = 230;
  let photoSize = null;
  if (letterImage) {
    const scale = Math.min(380 / letterImage.width, 200 / letterImage.height);
    photoSize = { width: letterImage.width * scale, height: letterImage.height * scale };
    if (photoPositionInput.value === 'top') {
      context.drawImage(letterImage, 88, startY, photoSize.width, photoSize.height);
      startY += photoSize.height + 42;
    }
  }
  const text = [greeting.value, body.value, signoff.value, sender.value].filter(Boolean).join('\n');
  const font = fontFamilies[fontInput.value] || fontFamilies.neat;
  let fontSize = 52;
  let lines = [];
  while (fontSize >= 22) {
    context.font = `${fontSize}px "${font}"`;
    lines = wrapText(context, text, 900);
    if (lines.length * fontSize * 1.4 < canvas.height - startY - 120) break;
    fontSize -= 2;
  }
  context.fillStyle = '#141C2B';
  context.font = `${fontSize}px "${font}"`;
  const alignment = alignmentInput.value;
  context.textAlign = alignment;
  const textX = alignment === 'center' ? canvas.width / 2 : 88;
  let y = startY;
  lines.forEach(line => {
    if (line) context.fillText(line, textX, y);
    y += line ? fontSize * 1.4 : fontSize * .7;
  });
  if (letterImage && photoPositionInput.value === 'end' && photoSize) {
    const photoY = Math.min(y + 24, canvas.height - photoSize.height - 120);
    context.drawImage(letterImage, 88, Math.max(startY, photoY), photoSize.width, photoSize.height);
  }
  context.textAlign = 'left';
  context.fillStyle = '#767E8C';
  context.font = '18px "Courier Prime"';
  context.fillText('MADE SLOWLY WITH INKBACK', 88, canvas.height - 60);
  return canvas;
}

downloadButton.addEventListener('click', async () => {
  if (!letterHasWords()) return;
  const label = downloadButton.innerHTML;
  downloadButton.disabled = true;
  downloadButton.textContent = 'Preparing your letter…';
  try {
    const font = fontFamilies[fontInput.value] || fontFamilies.neat;
    await waitForFont(font, `${greeting.value} ${body.value} ${signoff.value} ${sender.value}`);
    await waitForFont('Courier Prime', formatDate(dateInput.value));
    const link = document.createElement('a');
    link.download = 'inkback-letter.png';
    link.href = makeLetterCanvas().toDataURL('image/png');
    link.click();
    status.textContent = 'Your letter PNG has been prepared in this browser.';
  } catch (error) {
    status.textContent = error.message || 'Could not make that PNG. Please try again.';
  } finally {
    downloadButton.innerHTML = label;
    updateLetter();
  }
});

window.addEventListener('pagehide', () => {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
});
updateLetter();
