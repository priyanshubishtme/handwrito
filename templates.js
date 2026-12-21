// The post maker draws final-size images with the selected web font.
const canvas = document.querySelector('#template-canvas');
const context = canvas.getContext('2d');
const typeInput = document.querySelector('#template-type');
const textInput = document.querySelector('#template-text');
const sizeInput = document.querySelector('#template-size');
const fontInput = document.querySelector('#template-font');
const photoInput = document.querySelector('#template-photo');
const status = document.querySelector('#template-status');
const downloadButton = document.querySelector('#download-template');
let photo = null;
let photoUrl = '';
let renderNumber = 0;
let renderTimer = 0;

const dimensions = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920] };
const headings = { quote: 'A THOUGHT TO KEEP', letter: 'A LETTER, FROM YOU', photo: 'A DAY TO REMEMBER', announcement: 'A LITTLE ANNOUNCEMENT' };
function wrapText(text, maxWidth, fontSize, font) {
  context.font = `${fontSize}px "${font}"`;
  const lines = [];
  String(text).split('\n').forEach(paragraph => {
    if (!paragraph) { lines.push(''); return; }
    let line = '';
    paragraph.split(/\s+/).forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = candidate;
    });
    lines.push(line);
  });
  return lines.length ? lines : [''];
}
async function waitForFont(font, text) {
  const faces = await document.fonts.load(`80px "${font}"`, text || 'Inkback');
  await document.fonts.ready;
  if (!faces.length) throw new Error(`The ${font} font did not load. Check your connection and try again.`);
}
function drawFrame(width, height) {
  context.fillStyle = '#fffefa';
  context.fillRect(0, 0, width, height);
  context.strokeStyle = '#d9d2c6';
  context.lineWidth = 3;
  context.strokeRect(38, 38, width - 76, height - 76);
}
function drawTemplatePhoto(width, height) {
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
    context.fillStyle = '#eee9df';
    context.fillRect(x, y, photoWidth, photoHeight);
    context.fillStyle = '#68747a';
    context.font = '22px "DM Sans"';
    context.textAlign = 'center';
    context.fillText('YOUR PHOTO GOES HERE', width / 2, y + photoHeight / 2);
  }
  context.strokeStyle = '#d9d2c6';
  context.strokeRect(x, y, photoWidth, photoHeight);
}
async function drawTemplate() {
  const version = ++renderNumber;
  const type = typeInput.value;
  const words = textInput.value.trim() || 'A little thought, kept close.';
  const font = fontInput.value;
  const [width, height] = dimensions[sizeInput.value];
  status.textContent = 'Preparing your preview…';
  await waitForFont(font, words);
  await waitForFont('DM Sans', headings[type]);
  if (version !== renderNumber) return;

  canvas.width = width;
  canvas.height = height;
  drawFrame(width, height);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#68747a';
  context.font = '22px "DM Sans"';
  context.fillText(headings[type], width / 2, height * .12, width * .75);
  context.strokeStyle = '#b65f43';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(width * .43, height * .17);
  context.lineTo(width * .57, height * .17);
  context.stroke();

  let textCenter = height * .48;
  let maxWidth = width * .72;
  let fontSize = Math.round(width * .085);
  let availableHeight = height * .4;
  if (type === 'photo') {
    drawTemplatePhoto(width, height);
    textCenter = height * .72;
    maxWidth = width * .68;
    fontSize = Math.round(width * .07);
    availableHeight = height * .18;
  } else if (type === 'letter') {
    context.textAlign = 'left';
    context.fillStyle = '#b65f43';
    context.font = `48px "${font}"`;
    context.fillText('Dear you,', width * .16, height * .26);
    context.textAlign = 'center';
    textCenter = height * .5;
    maxWidth = width * .66;
  } else if (type === 'announcement') {
    context.fillStyle = '#b65f43';
    context.font = '22px "DM Sans"';
    context.fillText('PLEASE MAKE A NOTE', width / 2, height * .3);
    textCenter = height * .54;
  }

  let lines = [];
  while (fontSize >= 38) {
    lines = wrapText(words, maxWidth, fontSize, font);
    if (lines.length * fontSize * 1.3 <= availableHeight) break;
    fontSize -= 2;
  }
  lines = wrapText(words, maxWidth, fontSize, font);
  const lineHeight = fontSize * 1.3;
  const maxLines = Math.max(1, Math.floor(availableHeight / lineHeight));
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
  }
  context.fillStyle = '#263b45';
  context.textAlign = 'center';
  const firstY = textCenter - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => context.fillText(line, width / 2, firstY + index * lineHeight, maxWidth));
  context.fillStyle = '#68747a';
  context.font = '18px "DM Sans"';
  context.fillText('INKBACK · MADE SLOWLY', width / 2, height * .92);
  status.textContent = `${width} × ${height} preview · ready to download`;
}
function scheduleDraw() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(() => drawTemplate().catch(error => { status.textContent = error.message; }), 140);
}
[typeInput, textInput, sizeInput, fontInput].forEach(input => input.addEventListener(input === textInput ? 'input' : 'change', scheduleDraw));
photoInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => { photo = image; scheduleDraw(); };
  image.onerror = () => { status.textContent = 'That photo could not be opened. Try a JPG or PNG.'; };
  image.src = photoUrl;
});
downloadButton.addEventListener('click', async () => {
  const label = downloadButton.innerHTML;
  downloadButton.disabled = true;
  downloadButton.textContent = 'Preparing PNG…';
  try {
    window.clearTimeout(renderTimer);
    await drawTemplate();
    const link = document.createElement('a');
    link.download = `inkback-${typeInput.value}-${sizeInput.value}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    status.textContent = error.message || 'Could not create the PNG. Please try again.';
  } finally {
    downloadButton.disabled = false;
    downloadButton.innerHTML = label;
  }
});
scheduleDraw();
