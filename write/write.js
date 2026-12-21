// The Write tool keeps the draft in memory and creates previews/exports in this browser.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const messageInput = $('#message-input');
const paperStack = $('#paper-stack');
const statusMessage = $('#write-status');
const downloadButton = $('#download-button');
const templateButton = $('#template-button');
const supportedPhotoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const fontFamilies = { neat: 'Caveat', cursive: 'Homemade Apple', quick: 'Reenie Beanie', hindi: 'Kalam' };
const doodleArt = {
  flower: { label: 'Flower', viewBox: '0 0 80 100', paths: ['M40 46c0 19-2 34-1 48m0-32c-13-13-26-8-28 2 10 5 20 4 28-2m0 16c12-12 23-12 29-5-6 9-17 12-29 5', 'M37 36c-15 1-18-12-7-15-5-12 8-18 12-6 8-11 19-3 13 7 13 5 7 19-5 15 0 14-14 15-17 2-11 7-22-3-9-10Z'] },
  tea: { label: 'Tea cup', viewBox: '0 0 80 75', paths: ['M12 30h44v22a13 13 0 0 1-13 13H25a13 13 0 0 1-13-13Zm44 5h6a9 9 0 0 1 0 18h-7M7 68h65', 'M25 25c-8-8 8-10 1-19m15 19c-8-8 8-10 1-19'] },
  rain: { label: 'Rain cloud', viewBox: '0 0 80 70', paths: ['M18 40a13 13 0 0 1 2-25 20 20 0 0 1 38 6 10 10 0 0 1 3 19H18Z', 'm25 49-5 11m20-11-5 11m20-11-5 11'] },
  bird: { label: 'Bird', viewBox: '0 0 80 60', paths: ['M10 38c12-23 39-26 54-8l9 1-9 6c-5 11-21 16-35 8l-15 1 8-7c-4 1-8 1-12-1Z', 'M32 36c6-8 13-10 20-9-4 5-7 10-8 16m9-10h.2m10-3 8 1'] },
  heart: { label: 'Heart', viewBox: '0 0 80 70', paths: ['M40 59 12 33C-2 18 19 2 34 17l6 7 6-7C61 2 82 18 68 33L40 59Z'] }
};
const state = {
  style: 'neat',
  paper: 'ruled',
  ink: '#141210',
  photo: null,
  photoUrl: '',
  photoRequest: 0,
  doodles: [],
  nextDoodleId: 1,
  pages: [],
  activePage: 0
};
const measureCanvas = document.createElement('canvas');
const measureContext = measureCanvas.getContext('2d');
let renderFrame = 0;
let isExporting = false;

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = isError ? 'error' : 'info';
}
function currentHasWords() {
  return Boolean(messageInput.value.trim());
}
function currentHasContent() {
  return currentHasWords() || Boolean(state.photo);
}
function updateOutputs() {
  $('#message-count').textContent = `${messageInput.value.length} / 8000`;
  $('#size-output').textContent = `${$('#size-input').value} px`;
  $('#letter-spacing-output').textContent = `${Number($('#letter-spacing-input').value).toFixed(1)} px`;
  $('#line-spacing-output').textContent = `${Number($('#line-spacing-input').value).toFixed(1)}×`;
  $('#margin-output').textContent = `${$('#margin-input').value} px`;
  $('#variation-output').textContent = `${$('#variation-input').value}%`;
  const names = { '#141210': 'Ink black', '#1C2F6B': 'Notebook blue', '#704356': 'Berry' };
  $('#ink-name').textContent = names[state.ink.toUpperCase()] || 'Custom ink';
  downloadButton.disabled = !currentHasContent() || isExporting;
  templateButton.disabled = !currentHasWords();
  $('#print-button').disabled = !currentHasContent();
}
function fontForStyle() {
  return fontFamilies[state.style] || fontFamilies.neat;
}
function paperLabel() {
  return { plain: 'Plain', ruled: 'Ruled', grid: 'Grid', 'four-line': 'Four-line', vintage: 'Vintage' }[state.paper] || 'Ruled';
}
function randomVariation(text, index) {
  const variation = Number($('#variation-input').value) / 100;
  let hash = 2166136261;
  const seed = `${text}:${index}`;
  for (let i = 0; i < seed.length; i += 1) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  const normalized = (hash >>> 0) / 4294967295;
  const second = (Math.imul(hash ^ 0x45d9f3b, 2246822519) >>> 0) / 4294967295;
  return {
    tilt: `${((normalized * 2 - 1) * variation * 1.3).toFixed(2)}deg`,
    lift: `${((second * 2 - 1) * variation * 3).toFixed(2)}px`
  };
}
function textWidth(text, letterSpacing) {
  const glyphCount = Array.from(text).length;
  return measureContext.measureText(text).width + Math.max(0, glyphCount - 1) * letterSpacing;
}
function splitLongWord(word, maxWidth, letterSpacing) {
  const pieces = [];
  let piece = '';
  Array.from(word).forEach(character => {
    if (piece && textWidth(piece + character, letterSpacing) > maxWidth) {
      pieces.push(piece);
      piece = character;
    } else piece += character;
  });
  if (piece) pieces.push(piece);
  return pieces;
}
function wrapMessage(text, maxWidth) {
  const fontSize = Number($('#size-input').value);
  const letterSpacing = Number($('#letter-spacing-input').value);
  measureContext.font = `${fontSize}px "${fontForStyle()}"`;
  const lines = [];
  String(text).replace(/\r\n?/g, '\n').split('\n').forEach(paragraph => {
    if (!paragraph) {
      lines.push('');
      return;
    }
    let line = '';
    const tokens = paragraph.match(/\s+|[^\s]+/gu) || [];
    tokens.forEach(token => {
      if (/^\s+$/u.test(token)) {
        if (!line) {
          line = token;
        } else if (textWidth(line + token, letterSpacing) <= maxWidth) {
          line += token;
        } else {
          lines.push(line.trimEnd());
          line = '';
        }
        return;
      }
      const pieces = splitLongWord(token, maxWidth, letterSpacing);
      pieces.forEach((piece, pieceIndex) => {
        const candidate = line ? `${line}${pieceIndex === 0 ? '' : ''}${piece}` : piece;
        if (line && textWidth(candidate, letterSpacing) > maxWidth) {
          lines.push(line.trimEnd());
          line = piece;
        } else {
          line = candidate;
        }
        if (pieceIndex < pieces.length - 1) {
          lines.push(line);
          line = '';
        }
      });
    });
    lines.push(line.trimEnd());
  });
  return lines;
}
function makeSvgDoodle(name) {
  const art = doodleArt[name];
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', art.viewBox);
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  art.paths.forEach(data => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', data);
    svg.append(path);
  });
  return svg;
}
function makePaperSheet(pageIndex) {
  const sheet = document.createElement('article');
  sheet.className = `paper-sheet paper-${state.paper}${pageIndex === state.activePage ? ' is-active' : ''}`;
  sheet.setAttribute('aria-label', `Page ${pageIndex + 1} preview`);
  sheet.setAttribute('role', 'group');
  sheet.lang = state.style === 'hindi' ? 'hi' : 'en';
  sheet.style.setProperty('--page-margin', `${$('#margin-input').value}px`);
  sheet.style.setProperty('--write-size', `${$('#size-input').value}px`);
  sheet.style.setProperty('--line-spacing', $('#line-spacing-input').value);
  sheet.style.setProperty('--letter-spacing', `${$('#letter-spacing-input').value}px`);
  sheet.style.setProperty('--ink-color', state.ink);

  const heading = document.createElement('div');
  heading.className = 'paper-heading';
  const title = document.createElement('span');
  title.textContent = 'A PAGE OF YOUR OWN';
  const pageNumber = document.createElement('span');
  pageNumber.textContent = `PAGE ${String(pageIndex + 1).padStart(2, '0')}`;
  heading.append(title, pageNumber);

  const writing = document.createElement('div');
  writing.className = 'paper-writing';
  if (pageIndex === 0 && state.photo) {
    const photoBlock = document.createElement('figure');
    photoBlock.className = 'paper-photo';
    const image = document.createElement('img');
    image.src = state.photoUrl;
    image.alt = 'Photo added to this note';
    photoBlock.append(image);
    if ($('#photo-caption').value.trim()) {
      const caption = document.createElement('figcaption');
      caption.textContent = $('#photo-caption').value.trim();
      photoBlock.append(caption);
    }
    writing.append(photoBlock);
  }
  const textLines = document.createElement('div');
  textLines.className = 'paper-lines';
  textLines.style.fontFamily = `"${fontForStyle()}", cursive`;
  writing.append(textLines);

  const footer = document.createElement('div');
  footer.className = 'paper-footer';
  const footerLeft = document.createElement('span');
  footerLeft.textContent = 'INKBACK · MADE SLOWLY';
  const footerRight = document.createElement('span');
  footerRight.textContent = state.style === 'hindi' ? 'अपने शब्द' : 'WITH CARE';
  footer.append(footerLeft, footerRight);

  const doodleLayer = document.createElement('div');
  doodleLayer.className = 'paper-doodles';
  doodleLayer.setAttribute('aria-label', 'Placed doodles');
  sheet.append(heading, writing, footer, doodleLayer);
  return { sheet, writing, textLines, doodleLayer };
}
function appendWrittenLines(container, lines, offset = 0) {
  if (!lines.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-paper';
    empty.textContent = state.photo ? 'Your photo is ready. Add a few words whenever you like.' : 'Your words will find their place here. Start with a thought above.';
    container.append(empty);
    return;
  }
  lines.forEach((line, lineIndex) => {
    const row = document.createElement('div');
    row.className = `written-line${line ? '' : ' is-blank'}`;
    row.setAttribute('aria-hidden', 'true');
    const tokens = line.match(/\s+|[^\s]+/gu) || [];
    tokens.forEach(token => {
      if (/^\s+$/u.test(token)) {
        row.append(document.createTextNode(token));
        return;
      }
      const word = document.createElement('span');
      const variation = randomVariation(token, offset + lineIndex);
      word.className = 'written-word';
      word.textContent = token;
      word.style.setProperty('--tilt', variation.tilt);
      word.style.setProperty('--lift', variation.lift);
      row.append(word);
    });
    if (!line) row.append(document.createTextNode('\u00a0'));
    container.append(row);
  });
}
function clampPosition(value) {
  return Math.max(5, Math.min(95, value));
}
function placeDoodle(doodle, sheet, layer) {
  const art = doodleArt[doodle.name];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'placed-doodle';
  button.draggable = true;
  button.dataset.doodleId = String(doodle.id);
  button.setAttribute('aria-label', `${art.label} doodle. Drag or use arrow keys to move; press Delete to remove.`);
  button.title = 'Drag to move · arrow keys to nudge · Delete to remove';
  button.style.setProperty('--doodle-x', `${doodle.x}%`);
  button.style.setProperty('--doodle-y', `${doodle.y}%`);
  button.style.setProperty('--doodle-color', state.ink);
  button.append(makeSvgDoodle(doodle.name));
  let startPoint = null;

  button.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const bounds = sheet.getBoundingClientRect();
    startPoint = { x: doodle.x / 100 * bounds.width - (event.clientX - bounds.left), y: doodle.y / 100 * bounds.height - (event.clientY - bounds.top) };
    button.setPointerCapture?.(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (!startPoint || !(event.buttons & 1)) return;
    const bounds = sheet.getBoundingClientRect();
    doodle.x = clampPosition(((event.clientX - bounds.left + startPoint.x) / bounds.width) * 100);
    doodle.y = clampPosition(((event.clientY - bounds.top + startPoint.y) / bounds.height) * 100);
    button.style.setProperty('--doodle-x', `${doodle.x}%`);
    button.style.setProperty('--doodle-y', `${doodle.y}%`);
  });
  const stopMoving = () => { startPoint = null; };
  button.addEventListener('pointerup', stopMoving);
  button.addEventListener('pointercancel', stopMoving);
  button.addEventListener('keydown', event => {
    const step = event.shiftKey ? 5 : 1.5;
    const directions = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (directions[event.key]) {
      event.preventDefault();
      doodle.x = clampPosition(doodle.x + directions[event.key][0]);
      doodle.y = clampPosition(doodle.y + directions[event.key][1]);
      button.style.setProperty('--doodle-x', `${doodle.x}%`);
      button.style.setProperty('--doodle-y', `${doodle.y}%`);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      state.doodles = state.doodles.filter(item => item.id !== doodle.id);
      renderPages();
      setStatus(`${art.label} doodle removed.`);
    }
  });
  button.addEventListener('dragstart', event => {
    event.dataTransfer?.setData('text/plain', `placed:${doodle.id}`);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  });
  layer.append(button);
}
function addDoodle(name, page = state.activePage, x = 82, y = 82) {
  state.doodles.push({ id: state.nextDoodleId++, name, page, x: clampPosition(x), y: clampPosition(y) });
  renderPages();
  setStatus(`${doodleArt[name].label} added. Drag it or focus it and use the arrow keys to place it.`);
}
function installDropHandlers(sheet) {
  sheet.addEventListener('dragover', event => {
    event.preventDefault();
    sheet.classList.add('paper-drop-target');
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  });
  sheet.addEventListener('dragleave', event => {
    if (!sheet.contains(event.relatedTarget)) sheet.classList.remove('paper-drop-target');
  });
  sheet.addEventListener('drop', event => {
    event.preventDefault();
    sheet.classList.remove('paper-drop-target');
    const payload = event.dataTransfer?.getData('text/plain') || '';
    const bounds = sheet.getBoundingClientRect();
    const x = clampPosition(((event.clientX - bounds.left) / bounds.width) * 100);
    const y = clampPosition(((event.clientY - bounds.top) / bounds.height) * 100);
    if (payload.startsWith('placed:')) {
      const doodle = state.doodles.find(item => item.id === Number(payload.slice(7)));
      if (doodle) {
        doodle.page = Number(sheet.dataset.pageIndex);
        doodle.x = x;
        doodle.y = y;
        renderPages();
        setStatus(`${doodleArt[doodle.name].label} moved to page ${doodle.page + 1}.`);
      }
      return;
    }
    if (doodleArt[payload]) addDoodle(payload, Number(sheet.dataset.pageIndex), x, y);
  });
}
function renderPages() {
  cancelAnimationFrame(renderFrame);
  renderFrame = requestAnimationFrame(() => {
    paperStack.replaceChildren();
    const prototype = makePaperSheet(0);
    prototype.sheet.dataset.pageIndex = '0';
    paperStack.append(prototype.sheet);
    const size = Number($('#size-input').value);
    const lineHeight = size * Number($('#line-spacing-input').value);
    const width = Math.max(70, prototype.writing.clientWidth);
    const firstPhoto = prototype.writing.querySelector('.paper-photo');
    const firstReserve = firstPhoto ? firstPhoto.offsetHeight + 10 : 0;
    const firstCapacity = Math.max(1, Math.floor((prototype.writing.clientHeight - firstReserve) / lineHeight));
    const nextCapacity = Math.max(1, Math.floor(prototype.writing.clientHeight / lineHeight));
    const lines = wrapMessage(messageInput.value, width);
    const pages = [];
    if (!lines.length) {
      pages.push([]);
    } else {
      let lineIndex = 0;
      let pageIndex = 0;
      while (lineIndex < lines.length) {
        const capacity = pageIndex === 0 ? firstCapacity : nextCapacity;
        pages.push(lines.slice(lineIndex, lineIndex + capacity));
        lineIndex += capacity;
        pageIndex += 1;
      }
    }
    state.pages = pages;
    state.activePage = Math.max(0, Math.min(state.activePage, pages.length - 1));
    paperStack.replaceChildren();

    pages.forEach((pageLines, pageIndex) => {
      const parts = pageIndex === 0 ? prototype : makePaperSheet(pageIndex);
      const sheet = parts.sheet;
      sheet.dataset.pageIndex = String(pageIndex);
      sheet.classList.toggle('is-active', pageIndex === state.activePage);
      sheet.setAttribute('aria-label', `Page ${pageIndex + 1} of ${pages.length} preview`);
      parts.sheet.querySelector('.paper-heading span:last-child').textContent = `PAGE ${String(pageIndex + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
      const lineOffset = pages.slice(0, pageIndex).reduce((count, page) => count + page.length, 0);
      appendWrittenLines(parts.textLines, pageLines, lineOffset);
      state.doodles.filter(doodle => doodle.page === pageIndex).forEach(doodle => placeDoodle(doodle, sheet, parts.doodleLayer));
      installDropHandlers(sheet);
      paperStack.append(sheet);
    });
    $('#page-count').textContent = `Page ${state.activePage + 1} of ${pages.length}`;
    $('#previous-page').disabled = state.activePage === 0;
    $('#next-page').disabled = state.activePage >= pages.length - 1;
    updateOutputs();
  });
}
function scheduleRender() {
  cancelAnimationFrame(renderFrame);
  renderFrame = requestAnimationFrame(renderPages);
}
function addDoodleAtDrop(name) {
  if (doodleArt[name]) addDoodle(name);
}

$$('[data-starter]').forEach(button => button.addEventListener('click', () => {
  messageInput.value = button.dataset.starter || '';
  messageInput.dispatchEvent(new Event('input', { bubbles: true }));
  messageInput.focus();
}));
$$('.style-choice').forEach(button => button.addEventListener('click', () => {
  state.style = button.dataset.style || 'neat';
  $$('.style-choice').forEach(choice => {
    const selected = choice === button;
    choice.classList.toggle('is-selected', selected);
    choice.setAttribute('aria-pressed', String(selected));
  });
  scheduleRender();
}));
[messageInput, $('#size-input'), $('#letter-spacing-input'), $('#line-spacing-input'), $('#margin-input'), $('#variation-input'), $('#paper-input'), $('#photo-caption')].forEach(input => {
  input.addEventListener('input', scheduleRender);
  input.addEventListener('change', scheduleRender);
});
$('#paper-input').addEventListener('change', () => { state.paper = $('#paper-input').value; scheduleRender(); });
$('#ink-input').addEventListener('input', () => {
  state.ink = $('#ink-input').value.toUpperCase();
  scheduleRender();
});
$$('.doodle-choice').forEach(button => {
  button.addEventListener('click', () => addDoodleAtDrop(button.dataset.doodle));
  button.addEventListener('dragstart', event => {
    event.dataTransfer?.setData('text/plain', button.dataset.doodle || '');
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
  });
});
$('#previous-page').addEventListener('click', () => {
  if (state.activePage > 0) {
    state.activePage -= 1;
    renderPages();
  }
});
$('#next-page').addEventListener('click', () => {
  if (state.activePage < state.pages.length - 1) {
    state.activePage += 1;
    renderPages();
  }
});

function validPhoto(file) {
  const extension = file.name.split('.').pop().toLowerCase();
  return supportedPhotoTypes.includes(file.type.toLowerCase()) || (!file.type && ['jpg', 'jpeg', 'png', 'webp'].includes(extension));
}
function removePhoto() {
  state.photoRequest += 1;
  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
  state.photoUrl = '';
  state.photo = null;
  $('#photo-input').value = '';
  $('#photo-caption').value = '';
  $('#photo-caption').disabled = true;
  $('#remove-photo').hidden = true;
  scheduleRender();
}
$('#photo-input').addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const request = ++state.photoRequest;
  if (!validPhoto(file)) {
    setStatus('Choose a JPG, PNG, or WEBP image. Your current page is unchanged.', true);
    event.target.value = '';
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    setStatus('That photo is over 15 MB. Choose a smaller image to keep the page quick.', true);
    event.target.value = '';
    return;
  }
  const nextUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    if (request !== state.photoRequest) {
      URL.revokeObjectURL(nextUrl);
      return;
    }
    if (image.naturalWidth * image.naturalHeight > 40_000_000) {
      URL.revokeObjectURL(nextUrl);
      setStatus('That photo is too large to preview safely. Resize it and try again.', true);
      event.target.value = '';
      return;
    }
    if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
    state.photoUrl = nextUrl;
    state.photo = image;
    $('#photo-caption').disabled = false;
    $('#remove-photo').hidden = false;
    setStatus('Photo added locally. It will appear on the first page only.');
    scheduleRender();
  };
  image.onerror = () => {
    URL.revokeObjectURL(nextUrl);
    if (request !== state.photoRequest) return;
    setStatus('That photo could not be opened. Try another JPG, PNG, or WEBP image.', true);
    event.target.value = '';
  };
  image.src = nextUrl;
});
$('#remove-photo').addEventListener('click', () => {
  removePhoto();
  setStatus('Photo removed from the page.');
});

function canvasPaperColor() {
  return state.paper === 'vintage' ? '#F2E7CB' : '#FFFEF8';
}
function drawPaperPattern(context, width, height, scale) {
  context.fillStyle = canvasPaperColor();
  context.fillRect(0, 0, width, height);
  if (state.paper === 'plain') return;
  context.strokeStyle = state.paper === 'vintage' ? 'rgba(113,79,30,.16)' : 'rgba(28,47,107,.15)';
  context.lineWidth = Math.max(1, scale * .65);
  const line = y => {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  };
  if (state.paper === 'grid') {
    for (let y = 28 * scale; y < height; y += 28 * scale) line(y);
    for (let x = 28 * scale; x < width; x += 28 * scale) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke();
    }
  } else if (state.paper === 'four-line') {
    for (let y = 20 * scale; y < height; y += 38 * scale) {
      line(y); line(y + 4 * scale); line(y + 8 * scale);
    }
  } else {
    for (let y = 32 * scale; y < height; y += 32 * scale) line(y);
  }
  if (state.paper === 'vintage') {
    context.strokeStyle = 'rgba(121,86,0,.24)';
    context.lineWidth = 1.2 * scale;
    context.strokeRect(18 * scale, 18 * scale, width - 36 * scale, height - 36 * scale);
  }
}
function drawImageContain(context, image, x, y, maxWidth, maxHeight) {
  const scale = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, x, y, width, height);
  return { width, height };
}
function drawCanvasDoodles(context, pageIndex, width, height, scale) {
  if (typeof Path2D === 'undefined') return;
  state.doodles.filter(doodle => doodle.page === pageIndex).forEach(doodle => {
    const art = doodleArt[doodle.name];
    const viewBox = art.viewBox.split(' ').map(Number);
    const centerX = width * doodle.x / 100;
    const centerY = height * doodle.y / 100;
    const size = 54 * scale;
    context.save();
    context.translate(centerX - size / 2, centerY - size / 2);
    context.scale(size / viewBox[2], size / viewBox[3]);
    context.strokeStyle = state.ink;
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    art.paths.forEach(path => context.stroke(new Path2D(path)));
    context.restore();
  });
}
function drawCanvasWords(context, lines, x, baseline, fontSize, scale, lineHeight) {
  const letterSpacing = Number($('#letter-spacing-input').value) * scale;
  context.font = `${fontSize}px "${fontForStyle()}"`;
  context.fillStyle = state.ink;
  context.textBaseline = 'alphabetic';
  const lineOffset = state.pages.slice(0, state.activePage).reduce((count, page) => count + page.length, 0);
  lines.forEach((line, lineIndex) => {
    const tokens = line.match(/\s+|[^\s]+/gu) || [];
    let cursor = x;
    tokens.forEach(token => {
      if (/^\s+$/u.test(token)) {
        cursor += context.measureText(token).width + Array.from(token).length * letterSpacing;
        return;
      }
      const jitter = randomVariation(token, lineIndex + lineOffset);
      const tilt = parseFloat(jitter.tilt) * Math.PI / 180;
      const lift = parseFloat(jitter.lift) * scale;
      context.save();
      context.translate(cursor, baseline + lift);
      context.rotate(tilt);
      context.fillText(token, 0, 0);
      context.restore();
      cursor += context.measureText(token).width + Math.max(0, Array.from(token).length - 1) * letterSpacing;
    });
    baseline += lineHeight;
  });
}
function makePageCanvas(pageIndex) {
  const pageLines = state.pages[pageIndex] || [];
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not create an image. Try Print / Save as PDF instead.');
  const sheet = $('.paper-sheet.is-active');
  const scale = canvas.width / (sheet?.getBoundingClientRect().width || 620);
  drawPaperPattern(context, canvas.width, canvas.height, scale);

  const margin = Number($('#margin-input').value) * scale;
  context.fillStyle = '#716B60';
  context.font = `${8 * scale}px "DM Sans"`;
  context.textBaseline = 'alphabetic';
  context.fillText('A PAGE OF YOUR OWN', margin, 47 * scale);
  context.textAlign = 'right';
  context.fillText(`PAGE ${String(pageIndex + 1).padStart(2, '0')} / ${String(state.pages.length).padStart(2, '0')}`, canvas.width - margin, 47 * scale);
  context.textAlign = 'left';
  context.strokeStyle = 'rgba(20,18,16,.21)';
  context.lineWidth = scale;
  context.beginPath(); context.moveTo(margin, 56 * scale); context.lineTo(canvas.width - margin, 56 * scale); context.stroke();

  let writingTop = 91 * scale;
  const writingWidth = canvas.width - margin * 2;
  if (pageIndex === 0 && state.photo) {
    const photo = drawImageContain(context, state.photo, margin, writingTop, writingWidth, 126 * scale);
    if ($('#photo-caption').value.trim()) {
      context.fillStyle = '#6F685B';
      context.font = `italic ${10 * scale}px "DM Sans"`;
      context.fillText($('#photo-caption').value.trim(), margin, writingTop + photo.height + 12 * scale, writingWidth);
    }
    writingTop += 166 * scale;
  }
  const fontSize = Number($('#size-input').value) * scale;
  const lineHeight = fontSize * Number($('#line-spacing-input').value);
  drawCanvasWords(context, pageLines, margin, writingTop + fontSize, fontSize, scale, lineHeight);

  const footerY = canvas.height - 25 * scale;
  context.fillStyle = '#766F63';
  context.font = `700 ${8 * scale}px "DM Sans"`;
  context.fillText('INKBACK · MADE SLOWLY', margin, footerY);
  context.textAlign = 'right';
  context.fillStyle = '#1C2F6B';
  context.fillText(state.style === 'hindi' ? 'अपने शब्द' : 'WITH CARE', canvas.width - margin, footerY);
  context.textAlign = 'left';
  drawCanvasDoodles(context, pageIndex, canvas.width, canvas.height, scale);
  return canvas;
}
async function waitForHandwritingFont() {
  const font = fontForStyle();
  try {
    await document.fonts.load(`40px "${font}"`, messageInput.value || 'Inkback');
    await document.fonts.load('12px "DM Sans"', 'A PAGE OF YOUR OWN');
    await document.fonts.ready;
  } catch (error) {
    setStatus('A web font could not load. The browser will use its handwriting fallback for this export.', true);
  }
}
downloadButton.addEventListener('click', async () => {
  if (!currentHasContent()) {
    setStatus('Write a few words or add a photo before downloading.', true);
    return;
  }
  const originalLabel = downloadButton.innerHTML;
  isExporting = true;
  downloadButton.disabled = true;
  downloadButton.textContent = 'Preparing this page…';
  setStatus('Preparing a page image in this browser.');
  try {
    await waitForHandwritingFont();
    renderPages();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const canvas = makePageCanvas(state.activePage);
    const link = document.createElement('a');
    link.download = `inkback-page-${String(state.activePage + 1).padStart(2, '0')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatus(`Page ${state.activePage + 1} PNG downloaded locally. Print / Save as PDF includes every page.`);
  } catch (error) {
    setStatus(error.message || 'Could not create the PNG. Try again or use Print / Save as PDF.', true);
  } finally {
    isExporting = false;
    downloadButton.innerHTML = originalLabel;
    updateOutputs();
  }
});
$('#print-button').addEventListener('click', () => {
  if (!currentHasContent()) {
    setStatus('Write a few words or add a photo before printing.', true);
    return;
  }
  setStatus(`Opening print preview for ${state.pages.length} ${state.pages.length === 1 ? 'page' : 'pages'}. Choose Save as PDF in your print dialog.`);
  window.print();
});
$('#clear-button').addEventListener('click', () => {
  messageInput.value = '';
  $('#size-input').value = '28';
  $('#letter-spacing-input').value = '0.2';
  $('#line-spacing-input').value = '1.4';
  $('#margin-input').value = '62';
  $('#variation-input').value = '35';
  $('#paper-input').value = 'ruled';
  $('#ink-input').value = '#141210';
  state.style = 'neat';
  state.paper = 'ruled';
  state.ink = '#141210';
  state.doodles = [];
  state.activePage = 0;
  $$('.style-choice').forEach(button => {
    const selected = button.dataset.style === 'neat';
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  removePhoto();
  updateOutputs();
  scheduleRender();
  setStatus('Page cleared. Your note was not saved.');
  messageInput.focus();
});

$('#template-button').addEventListener('click', async () => {
  if (!currentHasWords()) {
    setStatus('Write a few words before using them in a template.', true);
    return;
  }
  const draft = {
    message: messageInput.value,
    style: state.style,
    paper: state.paper,
    ink: state.ink,
    createdAt: new Date().toISOString()
  };
  try {
    sessionStorage.setItem('inkback-write-template-draft', JSON.stringify(draft));
  } catch (error) {
    // Clipboard handoff remains available if this browser blocks session storage.
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is not available here.');
    await navigator.clipboard.writeText(messageInput.value);
    setStatus('Your words are copied. Opening Templates with your note ready to edit.');
    window.setTimeout(() => { window.location.href = '../templates/#template-editor'; }, 650);
  } catch (error) {
    const fallback = $('#template-fallback');
    const copyText = $('#template-copy-text');
    fallback.hidden = false;
    copyText.value = messageInput.value;
    copyText.focus();
    copyText.select();
    setStatus('Clipboard access is blocked in this browser. Your words are selected below; copy them, then open the template maker.');
  }
});
window.addEventListener('resize', scheduleRender, { passive: true });
window.addEventListener('pagehide', () => {
  if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
});
if (document.fonts?.ready) document.fonts.ready.then(scheduleRender);
try {
  const incoming = JSON.parse(sessionStorage.getItem('inkback-write-text-draft') || 'null');
  if (incoming && typeof incoming.message === 'string') {
    messageInput.value = incoming.message.slice(0, Number(messageInput.maxLength) || 8000);
    sessionStorage.removeItem('inkback-write-text-draft');
  }
} catch (error) {
  // The blank writing page remains available if this browser blocks session storage.
}
updateOutputs();
renderPages();
