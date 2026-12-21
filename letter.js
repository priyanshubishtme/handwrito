// Personal letter editor: no generated copy, only what you choose to write.
const greeting = document.querySelector('#letter-greeting');
const body = document.querySelector('#letter-body');
const signoff = document.querySelector('#letter-signoff');
const sender = document.querySelector('#letter-name');
const dateInput = document.querySelector('#letter-date');
const fontInput = document.querySelector('#letter-font');
const toneInput = document.querySelector('#letter-tone');
const preview = document.querySelector('#letter-preview');
const previewPaper = document.querySelector('#letter-paper-preview');
const photoInput = document.querySelector('#letter-photo');
const photoPreview = document.querySelector('#letter-photo-preview');
const downloadButton = document.querySelector('#download-letter');
const status = document.querySelector('#letter-status');
const fontFamilies = { neat: 'Caveat', everyday: 'Patrick Hand', cursive: 'Homemade Apple', hurried: 'Reenie Beanie', hindi: 'Kalam' };
let letterImage = null;
let photoUrl = '';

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
function updateLetter() {
  const style = fontInput.value;
  preview.className = `letter-copy handwriting ${style}`;
  previewPaper.className = `editor-preview paper paper-tone-${toneInput.value}`;
  preview.replaceChildren();
  const lines = [greeting.value, ...body.value.split('\n'), signoff.value, sender.value].filter((line, index, all) => line || (index > 0 && index < all.length - 1));
  if (!letterHasWords()) {
    const empty = document.createElement('p');
    empty.className = 'preview-empty';
    empty.textContent = 'Your words will appear here.';
    preview.append(empty);
  } else {
    lines.forEach(line => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line || '\u00a0';
      preview.append(paragraph);
    });
  }
  document.querySelector('.preview-date').textContent = formatDate(dateInput.value).toUpperCase();
  downloadButton.disabled = !letterHasWords();
  status.textContent = letterHasWords() ? 'Your letter is only saved when you download it.' : 'Nothing is generated for you. Your letter stays yours.';
}

dateInput.value = todayValue();
[greeting, body, signoff, sender, dateInput, fontInput, toneInput].forEach(input => input.addEventListener('input', updateLetter));
photoInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    letterImage = image;
    const thumbnail = document.createElement('img');
    thumbnail.src = photoUrl;
    thumbnail.alt = 'Photo included in the letter';
    photoPreview.replaceChildren(thumbnail);
    document.querySelector('#remove-letter-photo').hidden = false;
    updateLetter();
  };
  image.onerror = () => {
    status.textContent = 'That photo could not be opened. Try a JPG or PNG.';
    URL.revokeObjectURL(photoUrl);
    photoUrl = '';
    letterImage = null;
  };
  image.src = photoUrl;
});
function removePhoto() {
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
  toneInput.value = 'warm';
  removePhoto();
  greeting.focus();
});

function wrapText(context, text, maxWidth) {
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      const test = line ? `${line} ${word}` : word;
      if (line && context.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = test;
    });
    lines.push(line);
  });
  return lines;
}
async function waitForFont(font, text) {
  const faces = await document.fonts.load(`50px "${font}"`, text || 'Dear you');
  await document.fonts.ready;
  if (!faces.length) throw new Error(`The ${font} font did not load. Check your internet connection and try again.`);
}
function makeLetterCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const context = canvas.getContext('2d');
  const tones = { warm: '#fffefa', cream: '#f4efe5', sage: '#edf1e9' };
  context.fillStyle = tones[toneInput.value];
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = 'rgba(82,111,128,.18)';
  context.lineWidth = 1;
  for (let y = 178; y < canvas.height; y += 82) {
    context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke();
  }
  context.fillStyle = '#68747a';
  context.font = '22px "DM Sans"';
  context.fillText('A LETTER, FROM YOU', 88, 90);
  context.textAlign = 'right';
  context.fillText(formatDate(dateInput.value), 992, 90);
  context.textAlign = 'left';
  let startY = 230;
  if (letterImage) {
    const scale = Math.min(380 / letterImage.width, 200 / letterImage.height);
    context.drawImage(letterImage, 88, startY, letterImage.width * scale, letterImage.height * scale);
    startY += 242;
  }
  const text = [greeting.value, body.value, signoff.value, sender.value].filter(Boolean).join('\n');
  const font = fontFamilies[fontInput.value];
  let fontSize = 52;
  let lines = [];
  while (fontSize >= 32) {
    context.font = `${fontSize}px "${font}"`;
    lines = wrapText(context, text, 900);
    if (lines.length * fontSize * 1.4 < canvas.height - startY - 120) break;
    fontSize -= 2;
  }
  context.fillStyle = '#263b45';
  context.font = `${fontSize}px "${font}"`;
  let y = startY;
  lines.forEach(line => {
    if (line) context.fillText(line, 88, y);
    y += line ? fontSize * 1.4 : fontSize * .7;
  });
  context.fillStyle = '#68747a';
  context.font = '18px "DM Sans"';
  context.fillText('MADE SLOWLY WITH INKBACK', 88, canvas.height - 60);
  return canvas;
}

downloadButton.addEventListener('click', async () => {
  if (!letterHasWords()) return;
  const label = downloadButton.innerHTML;
  downloadButton.disabled = true;
  downloadButton.textContent = 'Preparing your letter…';
  try {
    const font = fontFamilies[fontInput.value];
    await waitForFont(font, `${greeting.value} ${body.value}`);
    await waitForFont('DM Sans', formatDate(dateInput.value));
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
updateLetter();
