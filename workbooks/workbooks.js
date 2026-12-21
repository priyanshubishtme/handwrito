// Small helpers keep the workbook shelf readable and easy to extend.
// An IIFE keeps these helpers local so they do not clash with the shared page script.
(() => {
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Each preset is just a title, a few practice lines, and gentle print settings.
const workbooks = [
  { id: 'pencil-strokes', category: 'basics', title: 'Pencil warm-ups', description: 'Long lines, waves, and loops to get your hand moving.', pages: 4, level: 'Beginner', font: 'Caveat', size: 34, text: 'Tall lines\nSmall waves\nRound loops\nSoft curves' },
  { id: 'small-letters', category: 'basics', title: 'Small letters', description: 'Meet lowercase letters in calm, bite-sized groups.', pages: 6, level: 'Beginner', font: 'Patrick Hand', size: 32, text: 'a a a a\ne e e e\ni i i i\no o o o\nu u u u\nm n r s' },
  { id: 'capital-letters', category: 'basics', title: 'Capital letters', description: 'Practice tall capitals, one friendly group at a time.', pages: 6, level: 'Beginner', font: 'Patrick Hand', size: 32, text: 'A B C D E\nF G H I J\nK L M N O\nP Q R S T\nU V W X Y Z' },
  { id: 'cursive-joins', category: 'cursive', title: 'Cursive joins', description: 'Follow the little bridges that connect each letter.', pages: 5, level: 'Getting started', font: 'Dancing Script', size: 34, text: 'ai  al  an  ar\nbe  bl  br  by\nch  cl  cr  st\nre  ri  th  wh' },
  { id: 'cursive-words', category: 'cursive', title: 'A few lovely words', description: 'Connect letters in useful words and easy phrases.', pages: 6, level: 'Getting started', font: 'Dancing Script', size: 36, text: 'hello\nlittle\nfriend\nhandwriting\na little kindness' },
  { id: 'thirty-day', category: 'cursive', title: '30-day practice', description: 'A small daily ritual for steadier, more relaxed writing.', pages: 30, level: 'All levels', font: 'Homemade Apple', size: 30, text: 'Day 1: small steps\nToday I write with care.\nA little practice adds up.' },
  { id: 'number-shapes', category: 'numbers', title: 'Number shapes', description: 'Trace each number, then write it in your own hand.', pages: 5, level: 'Beginner', font: 'Patrick Hand', size: 38, text: '0  0  0  0\n1  1  1  1\n2  2  2  2\n3  3  3  3\n4  5  6  7  8  9' },
  { id: 'count-and-write', category: 'numbers', title: 'Count and write', description: 'Practice number groups and keep the spacing even.', pages: 6, level: 'Beginner', font: 'Caveat', size: 36, text: '1   2   3   4   5\n6   7   8   9   10\n11   12   13   14\n15   16   17   18' },
  { id: 'number-words', category: 'numbers', title: 'Number words', description: 'Take number practice from figures to words.', pages: 5, level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: 'one\ntwo\nthree\nfour\nfive\nten' },
  { id: 'hindi-varnamala', category: 'hindi', title: 'Hindi varnamala', description: 'A gentle first pass through Hindi vowels and consonants.', pages: 8, level: 'Beginner', font: 'Kalam', size: 34, text: 'अ आ इ ई उ ऊ\nऋ ए ऐ ओ औ अं अः\nक ख ग घ ङ\nच छ ज झ ञ\nट ठ ड ढ ण\nत थ द ध न\nप फ ब भ म\nय र ल व श ष स ह' },
  { id: 'hindi-matras', category: 'hindi', title: 'Matras & sounds', description: 'Practice familiar consonant and matra combinations.', pages: 6, level: 'Getting started', font: 'Kalam', size: 34, text: 'का कि की कु कू\nके कै को कौ\nमा मि मी मु मू\nमे मै मो मौ' },
  { id: 'hindi-words', category: 'hindi', title: 'Hindi words', description: 'Write a few short, familiar Hindi words with care.', pages: 5, level: 'Growing confidence', font: 'Kalam', size: 35, text: 'कमल\nमाला\nनमस्ते\nभारत\nपानी' },
  { id: 'common-words', category: 'words', title: 'Common words', description: 'Build a steady hand with words you see every day.', pages: 8, level: 'Beginner', font: 'Caveat', size: 35, text: 'the\nand\nis\nit\nin\nat\nto\nwe\nyou\ncan' },
  { id: 'everyday-words', category: 'words', title: 'Everyday words', description: 'Practice useful words from home, school, and the world.', pages: 6, level: 'Getting started', font: 'Patrick Hand', size: 34, text: 'morning\nwindow\nfamily\nkindness\ngarden\nnotebook' },
  { id: 'word-patterns', category: 'words', title: 'Letter patterns', description: 'Notice familiar letter pairs as you write each word.', pages: 5, level: 'Growing confidence', font: 'Caveat', size: 34, text: 'little\npeople\nbright\nthought\nthrough\nquiet' },
  { id: 'short-sentences', category: 'sentences', title: 'Short sentences', description: 'Practice spacing and punctuation with simple lines.', pages: 6, level: 'Beginner', font: 'Patrick Hand', size: 30, text: 'I can take my time.\nThe sun is warm.\nWe write one line.' },
  { id: 'kind-words', category: 'sentences', title: 'Kind words', description: 'Copy small reminders that are good to keep close.', pages: 5, level: 'Getting started', font: 'Caveat', size: 32, text: 'You are doing well.\nSmall steps count.\nKeep going gently.' },
  { id: 'copywork', category: 'sentences', title: 'A little copywork', description: 'Stretch out with short, thoughtful lines to copy.', pages: 7, level: 'Growing confidence', font: 'Dancing Script', size: 29, text: 'Take a breath and begin.\nThere is no need to hurry.\nA good line starts with care.' }
];

const categoryNames = { basics: 'Basics', cursive: 'Cursive', numbers: 'Numbers', hindi: 'Hindi', words: 'Words', sentences: 'Sentences' };
const fontControl = $('#handwriting-font');
const textControl = $('#practice-text');
const sizeControl = $('#letter-size');
const lineControl = $('#line-style');
const traceControl = $('#trace-style');
const repeatControl = $('#repeat-count');
const nameControl = $('#learner-name');
const dateControl = $('#practice-date');
const showNameControl = $('#show-name');
const showDateControl = $('#show-date');
const previewPages = $('#preview-pages');
const makerStatus = $('#maker-status');
const printButton = $('#print-workbook');
const pageCountLabel = $('#preview-page-count');
const resultGrid = $('#workbook-grid');
const searchInput = $('#workbook-search');
const libraryCount = $('#library-count');
const emptyLibrary = $('#empty-library');
let selectedFilter = 'all';
let workbookTitle = 'My own practice';
let previewVersion = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Build thumbnails with text nodes so even unusual search/preset text is safe to display.
function makeThumbnail(workbook) {
  const image = element('div', 'workbook-thumbnail');
  image.setAttribute('role', 'img');
  image.setAttribute('aria-label', `A4 page thumbnail for ${workbook.title}`);
  const page = element('div', 'thumbnail-page');
  page.append(element('span', 'thumbnail-title'));
  page.append(element('span', 'thumbnail-prompt', workbook.text.split('\n')[0]));
  const lines = element('div', 'thumbnail-lines');
  for (let index = 0; index < 4; index += 1) lines.append(element('span'));
  page.append(lines);
  image.append(page);
  return image;
}

function makeCard(workbook) {
  const card = element('article', 'workbook-card');
  card.append(makeThumbnail(workbook));
  const copy = element('div', 'card-copy');
  copy.append(element('p', 'card-category', categoryNames[workbook.category]));
  copy.append(element('h3', '', workbook.title));
  copy.append(element('p', 'card-description', workbook.description));
  const meta = element('p', 'card-meta');
  meta.append(element('span', '', `${workbook.pages} ${workbook.pages === 1 ? 'page' : 'pages'}`));
  meta.append(element('span', '', workbook.level));
  copy.append(meta);
  const button = element('button', 'button button-outline card-load', 'Use this workbook');
  button.type = 'button';
  button.setAttribute('aria-label', `Load ${workbook.title} into the custom workbook maker`);
  button.append(element('span', '', ' ↗'));
  button.addEventListener('click', () => loadWorkbook(workbook));
  copy.append(button);
  card.append(copy);
  return card;
}

function updateLibrary() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const shown = workbooks.filter(workbook => {
    const matchesCollection = selectedFilter === 'all' || selectedFilter === workbook.category;
    const searchable = `${workbook.title} ${workbook.description} ${workbook.level} ${categoryNames[workbook.category]} ${workbook.text}`.toLocaleLowerCase();
    return matchesCollection && (!query || searchable.includes(query));
  });
  resultGrid.replaceChildren(...shown.map(makeCard));
  emptyLibrary.hidden = shown.length > 0;
  libraryCount.textContent = `${shown.length} ${shown.length === 1 ? 'workbook' : 'workbooks'}${selectedFilter === 'all' ? '' : ` in ${selectedFilter === 'own' ? 'My own text' : categoryNames[selectedFilter]}`}${query ? ` matching “${searchInput.value.trim()}”` : ''}`;
  if (!shown.length) {
    if (selectedFilter === 'own') {
      $('#empty-title').textContent = 'Your own text is ready when you are.';
      $('#empty-copy').textContent = 'Type a word, a name, or a line you would like to practice in the custom maker below.';
    } else {
      $('#empty-title').textContent = 'No workbook found just yet.';
      $('#empty-copy').textContent = query ? 'Try a shorter search or choose another collection.' : 'Try another collection, or make a page with your own words.';
    }
  }
}

$$('.filter-chip').forEach(button => button.addEventListener('click', () => {
  selectedFilter = button.dataset.filter;
  $$('.filter-chip').forEach(chip => {
    const active = chip === button;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
  updateLibrary();
  if (selectedFilter === 'own') {
    $('#workbook-maker').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    textControl.focus({ preventScroll: true });
  }
}));
searchInput.addEventListener('input', updateLibrary);

function loadWorkbook(workbook) {
  workbookTitle = workbook.title;
  textControl.value = workbook.text;
  fontControl.value = workbook.font;
  sizeControl.value = String(workbook.size);
  lineControl.value = workbook.category === 'basics' || workbook.category === 'numbers' || workbook.category === 'hindi' ? 'four-line' : 'ruled';
  traceControl.value = workbook.category === 'basics' || workbook.category === 'hindi' ? 'light' : 'dotted';
  repeatControl.value = workbook.category === 'basics' ? '4' : '3';
  showNameControl.checked = true;
  showDateControl.checked = true;
  updateLearnerFields();
  updatePreview();
  makerStatus.textContent = `${workbook.title} is ready to personalize. You can change any setting before printing.`;
  $('#workbook-maker').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function setToday() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateControl.value = localDate;
}

function updateLearnerFields() {
  $('#name-field').hidden = !showNameControl.checked;
  $('#date-field').hidden = !showDateControl.checked;
}

function getPrompts() {
  const size = Number(sizeControl.value);
  const maxChars = Math.max(26, Math.floor(1160 / size));
  const prompts = [];
  textControl.value.split(/\r?\n/).forEach(rawLine => {
    const words = rawLine.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return;
    let part = '';
    words.forEach(word => {
      // Break extra-long individual words too, so the preview can stay inside its page.
      const chunks = [];
      for (let start = 0; start < word.length; start += maxChars) chunks.push(word.slice(start, start + maxChars));
      chunks.forEach((chunk, index) => {
        const candidate = part ? `${part} ${chunk}` : chunk;
        if (part && candidate.length > maxChars) {
          prompts.push(part);
          part = chunk;
        } else {
          part = candidate;
        }
        if (index < chunks.length - 1) { prompts.push(part); part = ''; }
      });
    });
    if (part) prompts.push(part);
  });
  return prompts;
}

function groupPrompts(prompts) {
  const size = Number(sizeControl.value);
  const repeats = Number(repeatControl.value);
  const charsPerLine = Math.max(15, 170 / (size * 0.2646 * 0.53));
  const lineHeightMm = Math.max(9, size * 0.2646 * 1.3);
  const maxPageContent = 225;
  const groups = [];
  let group = [];
  let usedHeight = 0;
  prompts.forEach(prompt => {
    const wrappedRows = Math.max(1, Math.ceil(prompt.length / charsPerLine));
    const activityHeight = 9 + (repeats - 1 + wrappedRows) * lineHeightMm + 4;
    if (group.length && usedHeight + activityHeight > maxPageContent) {
      groups.push(group);
      group = [];
      usedHeight = 0;
    }
    group.push(prompt);
    usedHeight += activityHeight;
  });
  if (group.length) groups.push(group);
  return groups;
}

function formattedDate() {
  if (!dateControl.value) return '';
  const [year, month, day] = dateControl.value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function addLearnerDetails(header) {
  if (!showNameControl.checked && !showDateControl.checked) return;
  const row = element('div', 'page-learner-row');
  if (showNameControl.checked) {
    const name = element('div', 'learner-print-field');
    name.append(element('strong', '', 'NAME'));
    name.append(element('span', 'learner-print-value', nameControl.value.trim()));
    row.append(name);
  }
  if (showDateControl.checked) {
    const date = element('div', 'learner-print-field');
    date.append(element('strong', '', 'DATE'));
    date.append(element('span', 'learner-print-value', formattedDate()));
    row.append(date);
  }
  header.append(row);
}

function buildPage(prompts, pageNumber, totalPages) {
  const page = element('article', 'workbook-page');
  page.dataset.lineStyle = lineControl.value;
  page.dataset.traceStyle = traceControl.value;
  page.style.setProperty('--practice-font', `'${fontControl.value}'`);
  page.style.setProperty('--practice-size', `${sizeControl.value}px`);

  const header = element('header', 'page-header');
  const headingRow = element('div', 'page-heading-row');
  const headingCopy = element('div', 'page-heading-copy');
  headingCopy.append(element('p', 'page-kicker', 'INKBACK · HANDWRITING PRACTICE'));
  headingCopy.append(element('h2', 'page-title', workbookTitle));
  headingRow.append(headingCopy);
  headingRow.append(element('span', 'page-count', `PAGE ${pageNumber} / ${totalPages}`));
  header.append(headingRow);
  addLearnerDetails(header);
  page.append(header);

  const activityList = element('div', `page-activities line-${lineControl.value} trace-${traceControl.value}`);
  const repeats = Number(repeatControl.value);
  prompts.forEach((prompt, index) => {
    const activity = element('section', 'activity-block');
    const label = element('p', 'activity-label');
    label.append(element('span', 'activity-number', `${String(index + 1).padStart(2, '0')}.`));
    label.append(element('span', 'activity-prompt', prompt));
    activity.append(label);
    const lanes = element('div', 'practice-lanes');
    for (let line = 0; line < repeats; line += 1) {
      const practiceLine = element('div', 'practice-line');
      if (line === 0 && traceControl.value !== 'empty') practiceLine.append(element('span', 'trace-target', prompt));
      lanes.append(practiceLine);
    }
    activity.append(lanes);
    activityList.append(activity);
  });
  page.append(activityList);
  return page;
}

function updatePreview() {
  const version = ++previewVersion;
  const prompts = getPrompts();
  $('#letter-size-value').value = `${sizeControl.value} px`;
  $('#letter-size-value').textContent = `${sizeControl.value} px`;
  $('#practice-count').textContent = `${textControl.value.length} / 700`;
  printButton.disabled = prompts.length === 0;
  previewPages.replaceChildren();
  if (!prompts.length) {
    workbookTitle = 'My own practice';
    const page = element('article', 'workbook-page');
    page.append(element('div', 'empty-preview-note', 'Add a word or a short sentence to see your A4 practice page.'));
    previewPages.append(page);
    pageCountLabel.textContent = 'Waiting for your words';
    makerStatus.textContent = 'Your preview is ready when you are. Add a word or sentence above.';
    return;
  }
  const pages = groupPrompts(prompts);
  pages.forEach((group, index) => previewPages.append(buildPage(group, index + 1, pages.length)));
  pageCountLabel.textContent = `${pages.length} ${pages.length === 1 ? 'page' : 'pages'} · ${prompts.length} practice ${prompts.length === 1 ? 'prompt' : 'prompts'}`;
  if (version === previewVersion) makerStatus.textContent = `${prompts.length} practice ${prompts.length === 1 ? 'prompt' : 'prompts'} arranged across ${pages.length} A4 ${pages.length === 1 ? 'page' : 'pages'}.`;
}

function updateTitleForOwnText() {
  workbookTitle = 'My own practice';
  updatePreview();
}

[textControl, nameControl, dateControl].forEach(input => input.addEventListener('input', () => {
  if (input === textControl) updateTitleForOwnText();
  else updatePreview();
}));
[fontControl, sizeControl, lineControl, traceControl, repeatControl].forEach(input => input.addEventListener('input', updatePreview));
[fontControl, lineControl, traceControl, repeatControl].forEach(input => input.addEventListener('change', updatePreview));
showNameControl.addEventListener('change', () => { updateLearnerFields(); updatePreview(); });
showDateControl.addEventListener('change', () => { updateLearnerFields(); updatePreview(); });

async function waitForFonts() {
  if (!document.fonts) return;
  const font = fontControl.value;
  const sample = getPrompts().join(' ') || 'Handwriting practice';
  const fontPromise = Promise.all([
    document.fonts.load(`${sizeControl.value}px "${font}"`, sample),
    document.fonts.load('16px "DM Sans"', 'Handwriting practice'),
    document.fonts.load('22px "Bricolage Grotesque"', workbookTitle)
  ]).then(() => document.fonts.ready);
  let timeoutId;
  const timeout = new Promise((resolve, reject) => {
    timeoutId = window.setTimeout(() => reject(new Error('The handwriting font is taking a while to load. Check your connection and try printing again.')), 12000);
  });
  try {
    await Promise.race([fontPromise, timeout]);
  } finally {
    window.clearTimeout(timeoutId);
  }
}

printButton.addEventListener('click', async () => {
  if (!getPrompts().length) return;
  printButton.disabled = true;
  const originalText = printButton.textContent;
  printButton.textContent = 'Preparing your pages…';
  makerStatus.textContent = 'Waiting for the handwriting font before opening the print dialog…';
  try {
    await waitForFonts();
    // Re-render after the selected face is ready, then invoke the browser's own print / PDF dialog.
    updatePreview();
    window.print();
    makerStatus.textContent = 'Print dialog closed. Your workbook is still here if you would like to make changes.';
  } catch (error) {
    makerStatus.textContent = error.message || 'The page could not prepare for printing. Please try again.';
  } finally {
    printButton.textContent = originalText;
    printButton.disabled = getPrompts().length === 0;
  }
});

$('#reset-workbook').addEventListener('click', () => {
  workbookTitle = 'My own practice';
  textControl.value = '';
  nameControl.value = '';
  fontControl.value = 'Caveat';
  sizeControl.value = '34';
  lineControl.value = 'four-line';
  traceControl.value = 'light';
  repeatControl.value = '3';
  showNameControl.checked = true;
  showDateControl.checked = true;
  setToday();
  updateLearnerFields();
  updatePreview();
  textControl.focus();
});

// The parent-provided backup script can use these controls. Keep updates in sync after a restore.
document.addEventListener('backup:restored', () => {
  updateLearnerFields();
  updatePreview();
});

setToday();
updateLearnerFields();
try {
  const incoming = JSON.parse(sessionStorage.getItem('inkback-workbook-draft') || 'null');
  if (incoming && typeof incoming.message === 'string') {
    textControl.value = incoming.message.slice(0, 700);
    sessionStorage.removeItem('inkback-workbook-draft');
    workbookTitle = 'A page from Scan';
  }
} catch (error) {
  // The custom workbook remains empty and ready if session storage is unavailable.
}
updateLibrary();
updatePreview();
})();
