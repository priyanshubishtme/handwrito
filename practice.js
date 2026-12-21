// The worksheet is built with text nodes so user-entered words are never treated as HTML.
const wordsInput = document.querySelector('#practice-words');
const fontInput = document.querySelector('#practice-font');
const pageSizeInput = document.querySelector('#practice-page-size');
const repetitionsInput = document.querySelector('#practice-repetitions');
const traceInput = document.querySelector('#practice-trace');
const nameInput = document.querySelector('#learner-name');
const dateInput = document.querySelector('#learner-date');
const status = document.querySelector('#practice-status');
const printButton = document.querySelector('#print-worksheet');
const sheet = document.querySelector('#practice-sheet');
const activities = document.querySelector('#practice-activities');
const sheetName = document.querySelector('#worksheet-name');
const sheetDate = document.querySelector('#worksheet-date');
const instruction = document.querySelector('#worksheet-instruction');
const caption = document.querySelector('#preview-caption');
const pageRule = document.querySelector('#practice-page-rule');

const fontStacks = {
  'Caveat': '"Caveat", cursive',
  'Patrick Hand': '"Patrick Hand", cursive',
  'Indie Flower': '"Indie Flower", cursive',
  'Dancing Script': '"Dancing Script", cursive',
  'Architects Daughter': '"Architects Daughter", cursive',
  'Gochi Hand': '"Gochi Hand", cursive',
  'Handlee': '"Handlee", cursive',
  'Reenie Beanie': '"Reenie Beanie", cursive',
  'Kalam': '"Kalam", cursive'
};

let previousDraftWasValid = true;
let fontRequest = 0;

function readDraft() {
  const phrases = wordsInput.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!phrases.length) return { error: 'Add at least one word or short sentence to make a worksheet.' };
  if (phrases.length > 4) return { error: 'Use up to 4 lines. Remove an extra line to continue.' };
  if (phrases.some(phrase => Array.from(phrase).length > 32)) {
    return { error: 'Keep each line to 32 characters or fewer so it fits on the printed page.' };
  }
  return { phrases };
}

function syncPageSize() {
  const isLetter = pageSizeInput.value === 'letter';
  const pageName = isLetter ? 'Letter' : 'A4';
  sheet.dataset.paperSize = isLetter ? 'letter' : 'a4';
  pageRule.textContent = `@page { size: ${pageName} portrait; margin: 0; }`;
  caption.textContent = `${isLetter ? 'US Letter' : 'A4'} page · Choose the same size in the print dialog if it asks.`;
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function makeGuide(className) {
  const guide = document.createElement('div');
  guide.className = `writing-guide ${className}`;
  guide.setAttribute('aria-hidden', 'true');
  return guide;
}

function renderActivities(phrases) {
  const repetitions = Number(repetitionsInput.value);
  const showTrace = traceInput.checked;
  const fontStack = fontStacks[fontInput.value] || fontStacks.Caveat;
  const fragment = document.createDocumentFragment();

  phrases.forEach((phrase, index) => {
    const activity = document.createElement('section');
    activity.className = 'practice-activity';

    const heading = document.createElement('h3');
    heading.className = 'activity-heading';
    const number = document.createElement('span');
    number.className = 'activity-number';
    number.textContent = String(index + 1).padStart(2, '0');
    const prompt = document.createElement('span');
    prompt.textContent = phrase;
    heading.append(number, prompt);

    const guides = document.createElement('div');
    guides.className = 'practice-guides';
    if (showTrace) {
      const traceRow = makeGuide('trace-row');
      const traceCopy = document.createElement('span');
      traceCopy.className = 'trace-copy';
      traceCopy.textContent = phrase;
      traceCopy.style.fontFamily = fontStack;
      traceRow.append(traceCopy);
      guides.append(traceRow);
    }
    for (let line = 0; line < repetitions; line += 1) {
      guides.append(makeGuide('blank-row'));
    }

    activity.append(heading, guides);
    fragment.append(activity);
  });
  activities.replaceChildren(fragment);
}

function updatePreview() {
  const draft = readDraft();
  const isValid = !draft.error;
  wordsInput.setAttribute('aria-invalid', String(!isValid));
  printButton.disabled = !isValid;
  status.classList.toggle('is-error', !isValid);

  if (!isValid) {
    status.textContent = draft.error;
    previousDraftWasValid = false;
    return;
  }

  syncPageSize();
  sheetName.textContent = nameInput.value.trim();
  sheetDate.textContent = formatDate(dateInput.value);
  instruction.textContent = traceInput.checked
    ? 'Trace the example, then write it on the guide lines.'
    : 'Use the guide lines to practice each word or sentence.';
  renderActivities(draft.phrases);

  if (!previousDraftWasValid) {
    status.textContent = 'That looks good. Your preview is ready to print or save as a PDF.';
  }
  previousDraftWasValid = true;
}

wordsInput.addEventListener('input', updatePreview);
[nameInput, dateInput].forEach(input => input.addEventListener('input', updatePreview));
[pageSizeInput, repetitionsInput, traceInput].forEach(input => input.addEventListener('change', updatePreview));
fontInput.addEventListener('change', () => {
  updatePreview();
  prepareSelectedFont();
});

async function prepareSelectedFont() {
  const thisRequest = ++fontRequest;
  const draft = readDraft();
  if (draft.error) { printButton.disabled = true; return; }
  printButton.disabled = true;
  status.textContent = `Loading ${fontInput.value} for a crisp printed page…`;
  try {
    const faces = await document.fonts.load(`28px "${fontInput.value}"`, draft.phrases.join(' '));
    await document.fonts.ready;
    if (thisRequest !== fontRequest) return;
    const latestDraft = readDraft();
    if (latestDraft.error) {
      status.textContent = latestDraft.error;
      printButton.disabled = true;
      return;
    }
    if (!faces.length) status.textContent = `${fontInput.value} did not load. The browser fallback is ready; check your connection for the selected Google Font.`;
    else status.textContent = 'Your preview and selected handwriting are ready to print.';
    printButton.disabled = false;
  } catch (error) {
    if (thisRequest !== fontRequest) return;
    const latestDraft = readDraft();
    status.textContent = latestDraft.error || 'The selected Google Font did not load. Check your connection; you can still use a similar browser font.';
    printButton.disabled = Boolean(latestDraft.error);
  }
}

printButton.addEventListener('click', () => {
  const draft = readDraft();
  if (draft.error) {
    updatePreview();
    wordsInput.focus();
    return;
  }
  // Set the page size immediately before print; calling print synchronously also preserves the browser's user-gesture permission.
  syncPageSize();
  status.textContent = 'In the print dialog, choose a printer or select “Save as PDF.”';
  window.print();
});

updatePreview();
prepareSelectedFont();
