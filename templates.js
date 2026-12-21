// The post maker builds final-size PNGs locally; images and text are never uploaded.
const canvas = document.querySelector('#template-canvas');
const context = canvas.getContext('2d');
const typeInput = document.querySelector('#template-type');
const textInput = document.querySelector('#template-text');
const sizeInput = document.querySelector('#template-size');
const fontInput = document.querySelector('#template-font');
const scaleInput = document.querySelector('#template-scale');
const scaleValue = document.querySelector('#template-scale-value');
const alignInput = document.querySelector('#template-align');
const fontSample = document.querySelector('#template-font-sample');
const photoInput = document.querySelector('#template-photo');
const removePhotoButton = document.querySelector('#remove-template-photo');
const status = document.querySelector('#template-status');
const downloadButton = document.querySelector('#download-template');
const presetButtons = [...document.querySelectorAll('.template-preset')];
const handChoices = [...document.querySelectorAll('.template-hand-choice')];
const showcaseText = document.querySelector('#template-showcase-text');

const dimensions = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920] };
const headings = { quote: 'A THOUGHT TO KEEP', letter: 'A LETTER, FROM YOU', photo: 'A DAY TO REMEMBER', announcement: 'A LITTLE ANNOUNCEMENT' };
const paperTones = { quote: '#FFFEF8', letter: '#F4B91F', photo: '#171512', announcement: '#FFFEF8' };
const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
let photo = null;
let photoUrl = '';
let photoRequest = 0;
let renderNumber = 0;
let renderTimer = 0;

function updateFontSample() {
  fontSample.style.fontFamily = `"${fontInput.value}", cursive`;
  fontSample.textContent = fontInput.value === 'Kalam' ? 'आपके अपने शब्द।' : 'A day in your hand.';
}
function updateScaleLabel() {
  scaleValue.value = `${scaleInput.value}%`;
  scaleValue.textContent = `${scaleInput.value}%`;
}
function isSupportedPhoto(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  return supportedTypes.includes(file.type.toLowerCase()) || (!file.type && ['jpg', 'jpeg', 'png', 'webp'].includes(extension));
}

// Break an overlong word by characters instead of drawing it outside the page.
function wrapText(text, maxWidth, fontSize, font) {
  context.font = `${fontSize}px "${font}"`;
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      const pieces = [];
      let piece = '';
      Array.from(word).forEach(character => {
        if (piece && context.measureText(piece + character).width > maxWidth) {
          pieces.push(piece);
          piece = character;
        } else piece += character;
      });
      if (piece) pieces.push(piece);
      pieces.forEach((part, index) => {
        const candidate = line ? `${line}${index === 0 ? ' ' : ''}${part}` : part;
        if (line && context.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = part;
        } else line = candidate;
        if (index < pieces.length - 1) { lines.push(line); line = ''; }
      });
    });
    lines.push(line);
  });
  return lines.length ? lines : [''];
}

async function waitForFont(font, text) {
  const faces = await document.fonts.load(`80px "${font}"`, text || 'Inkback');
  await document.fonts.ready;
  if (!faces.length) throw new Error(`The ${font} font did not load. Check your connection, then try again.`);
}
function drawFrame(width, height, type) {
  context.fillStyle = paperTones[type] || paperTones.quote;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = type === 'photo' ? 'rgba(255,254,248,.42)' : 'rgba(23,21,18,.2)';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(38, 38);
  context.lineTo(width - 90, 38);
  context.lineTo(width - 38, 90);
  context.lineTo(width - 38, height - 38);
  context.lineTo(38, height - 38);
  context.closePath();
  context.stroke();
}
function drawTemplatePhoto(width, height, type) {
  const x = width * .14;
  const y = height * .21;
  const photoWidth = width * .72;
  const photoHeight = height * .38;
  if (photo) {
    const scale = Math.max(photoWidth / photo.width, photoHeight / photo.height);
    const cropWidth = photoWidth / scale;
    const cropHeight = photoHeight / scale;
    context.drawImage(photo, (photo.width - cropWidth) / 2, (photo.height - cropHeight) / 2, cropWidth, cropHeight, x, y, photoWidth, photoHeight);
  } else {
    context.fillStyle = type === 'photo' ? '#34312B' : '#EFE7D2';
    context.fillRect(x, y, photoWidth, photoHeight);
    context.fillStyle = type === 'photo' ? '#F4B91F' : '#47433B';
    context.font = '22px "DM Sans"';
    context.textAlign = 'center';
    context.fillText('YOUR PHOTO GOES HERE', width / 2, y + photoHeight / 2);
  }
  context.strokeStyle = type === 'photo' ? 'rgba(255,254,248,.35)' : 'rgba(23,21,18,.2)';
  context.lineWidth = 2;
  context.strokeRect(x, y, photoWidth, photoHeight);
}

async function drawTemplate() {
  const version = ++renderNumber;
  const type = typeInput.value;
  const words = textInput.value.trim() || 'A little thought, kept close.';
  const font = fontInput.value;
  const alignment = alignInput.value;
  const scale = Number(scaleInput.value) / 100;
  const [width, height] = dimensions[sizeInput.value] || dimensions.square;
  status.textContent = 'Preparing your preview…';
  await Promise.all([waitForFont(font, words), waitForFont('DM Sans', headings[type])]);
  if (version !== renderNumber) return false;

  canvas.width = width;
  canvas.height = height;
  drawFrame(width, height, type);
  const onDark = type === 'photo';
  const foreground = onDark ? '#FFFEF8' : '#171512';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = foreground;
  context.font = '22px "DM Sans"';
  context.fillText(headings[type], width / 2, height * .12, width * .75);
  context.strokeStyle = '#F4B91F';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(width * .43, height * .17);
  context.lineTo(width * .57, height * .17);
  context.stroke();

  let textCenter = height * .48;
  let maxWidth = width * .72;
  let fontSize = Math.round(width * .085 * scale);
  let availableHeight = height * .4;
  if (type === 'photo') {
    drawTemplatePhoto(width, height, type);
    textCenter = height * .72;
    maxWidth = width * .68;
    fontSize = Math.round(width * .07 * scale);
    availableHeight = height * .18;
  } else if (type === 'letter') {
    context.textAlign = 'left';
    context.fillStyle = '#203B7A';
    context.font = `48px "${font}"`;
    context.fillText('Dear you,', width * .16, height * .26);
    textCenter = height * .5;
    maxWidth = width * .66;
  } else if (type === 'announcement') {
    context.fillStyle = foreground;
    context.font = '22px "DM Sans"';
    context.textAlign = 'center';
    context.fillText('PLEASE MAKE A NOTE', width / 2, height * .3);
    textCenter = height * .54;
  }

  const left = (width - maxWidth) / 2;
  const anchor = alignment === 'left' ? left : width / 2;
  context.textAlign = alignment;
  let lines = [];
  while (fontSize > 30) {
    lines = wrapText(words, maxWidth, fontSize, font);
    if (lines.length * fontSize * 1.28 <= availableHeight) break;
    fontSize -= 2;
  }
  lines = wrapText(words, maxWidth, fontSize, font);
  const lineHeight = fontSize * 1.28;
  const maxLines = Math.max(1, Math.floor(availableHeight / lineHeight));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    let finalLine = lines[maxLines - 1];
    while (finalLine && context.measureText(`${finalLine}…`).width > maxWidth) finalLine = finalLine.slice(0, -1);
    lines[maxLines - 1] = `${finalLine}…`;
  }
  context.fillStyle = foreground;
  context.font = `${fontSize}px "${font}"`;
  const firstY = textCenter - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => context.fillText(line, anchor, firstY + index * lineHeight, maxWidth));
  context.fillStyle = foreground;
  context.font = '18px "DM Sans"';
  context.textAlign = 'center';
  context.fillText('INKBACK · MADE SLOWLY', width / 2, height * .92);
  status.textContent = `${width} × ${height} preview · ready to download`;
  return true;
}

function scheduleDraw() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(() => drawTemplate().catch(error => { status.textContent = error.message; }), 140);
}
[typeInput, textInput, sizeInput, fontInput, alignInput].forEach(input => input.addEventListener(input === textInput ? 'input' : 'change', scheduleDraw));
scaleInput.addEventListener('input', () => { updateScaleLabel(); scheduleDraw(); });
fontInput.addEventListener('change', updateFontSample);

function syncPresetSelection(type) {
  presetButtons.forEach(button => {
    const active = button.dataset.templateType === type;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}
function syncHandSelection(font) {
  handChoices.forEach(button => {
    const active = button.dataset.font === font;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  showcaseText.style.fontFamily = `"${font}", cursive`;
}
presetButtons.forEach(button => button.addEventListener('click', () => {
  typeInput.value = button.dataset.templateType;
  syncPresetSelection(typeInput.value);
  typeInput.dispatchEvent(new Event('change', { bubbles: true }));
  document.querySelector('#template-workspace').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}));
typeInput.addEventListener('change', () => syncPresetSelection(typeInput.value));
handChoices.forEach(button => button.addEventListener('click', () => {
  fontInput.value = button.dataset.font;
  syncHandSelection(fontInput.value);
  fontInput.dispatchEvent(new Event('change', { bubbles: true }));
}));
fontInput.addEventListener('change', () => syncHandSelection(fontInput.value));
syncPresetSelection(typeInput.value);
syncHandSelection(fontInput.value);

photoInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  const thisRequest = ++photoRequest;
  if (!isSupportedPhoto(file)) {
    status.textContent = 'Choose a JPG, PNG, or WEBP photo. Your current photo is unchanged.';
    photoInput.value = '';
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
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
    photo = image;
    removePhotoButton.hidden = false;
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    scheduleDraw();
  };
  image.onerror = () => {
    URL.revokeObjectURL(nextUrl);
    if (thisRequest !== photoRequest) return;
    status.textContent = 'That photo could not be opened. Try another JPG, PNG, or WEBP image.';
    photoInput.value = '';
  };
  image.src = nextUrl;
});
function removePhoto() {
  photoRequest += 1;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = '';
  photo = null;
  photoInput.value = '';
  removePhotoButton.hidden = true;
  scheduleDraw();
}
removePhotoButton.addEventListener('click', removePhoto);

downloadButton.addEventListener('click', async () => {
  const controls = [typeInput, textInput, sizeInput, fontInput, scaleInput, alignInput, photoInput, removePhotoButton];
  const priorDisabled = controls.map(control => control.disabled);
  const label = downloadButton.innerHTML;
  downloadButton.disabled = true;
  controls.forEach(control => { control.disabled = true; });
  downloadButton.textContent = 'Preparing PNG…';
  try {
    window.clearTimeout(renderTimer);
    const font = fontInput.value;
    await Promise.all([waitForFont(font, textInput.value), waitForFont('DM Sans', headings[typeInput.value])]);
    await drawTemplate();
    const link = document.createElement('a');
    link.download = `inkback-${typeInput.value}-${sizeInput.value}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    status.textContent = 'Your PNG has been prepared in this browser.';
  } catch (error) {
    status.textContent = error.message || 'Could not create the PNG. Check your connection and try again.';
  } finally {
    controls.forEach((control, index) => { control.disabled = priorDisabled[index]; });
    downloadButton.innerHTML = label;
    downloadButton.disabled = false;
  }
});

window.addEventListener('pagehide', () => {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
});
updateFontSample();
updateScaleLabel();
scheduleDraw();
