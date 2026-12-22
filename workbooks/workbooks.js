// Small helpers keep the workbook shelf readable and easy to extend.
// An IIFE keeps these helpers local so they do not clash with the shared page script.
(() => {
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Presets are source text and print settings; the A4 maker paginates them when opened.
const workbooks = [
  { id: 'pencil-strokes', category: 'basics', title: 'Pencil warm-ups', description: 'Long lines, waves, and loops to get your hand moving.', level: 'Beginner', font: 'Caveat', size: 34, text: 'Tall lines\nSmall waves\nRound loops\nSoft curves' },
  { id: 'small-letters', category: 'basics', title: 'Small letters', description: 'Meet lowercase letters in calm, bite-sized groups.', level: 'Beginner', font: 'Patrick Hand', size: 32, text: 'a a a a\ne e e e\ni i i i\no o o o\nu u u u\nm n r s' },
  { id: 'capital-letters', category: 'basics', title: 'Capital letters', description: 'Practice tall capitals, one friendly group at a time.', level: 'Beginner', font: 'Patrick Hand', size: 32, text: 'A B C D E\nF G H I J\nK L M N O\nP Q R S T\nU V W X Y Z' },
  { id: 'cursive-joins', category: 'cursive', title: 'Cursive joins', description: 'Follow the little bridges that connect each letter.', level: 'Getting started', font: 'Dancing Script', size: 34, text: 'ai  al  an  ar\nbe  bl  br  by\nch  cl  cr  st\nre  ri  th  wh' },
  { id: 'cursive-words', category: 'cursive', title: 'A few lovely words', description: 'Connect letters in useful words and easy phrases.', level: 'Getting started', font: 'Dancing Script', size: 36, text: 'hello\nlittle\nfriend\nhandwriting\na little kindness' },
  { id: 'thirty-day', category: 'cursive', title: '30-day practice', description: 'Thirty short daily prompts for a steady handwriting habit.', level: 'All levels', font: 'Homemade Apple', size: 30, text: 'Day 01 · Start with a calm line.\nDay 02 · Make a row of gentle loops.\nDay 03 · Write your name with care.\nDay 04 · Practice the letters you enjoy.\nDay 05 · Give each word a little space.\nDay 06 · Keep your letters sitting on the line.\nDay 07 · Copy a kind word.\nDay 08 · Join two letters smoothly.\nDay 09 · Make a neat row of tall letters.\nDay 10 · Write a word that makes you smile.\nDay 11 · Slow down and shape each curve.\nDay 12 · Practice a short greeting.\nDay 13 · Leave a clear space between words.\nDay 14 · Write one sentence with care.\nDay 15 · Try a line of flowing cursive.\nDay 16 · Practice the letters in your name.\nDay 17 · Copy a word from a favorite book.\nDay 18 · Keep your writing light and easy.\nDay 19 · Make a row of round letters.\nDay 20 · Write a sentence about today.\nDay 21 · Connect each letter gently.\nDay 22 · Practice a few familiar words.\nDay 23 · Make your lowercase letters even.\nDay 24 · Copy a helpful reminder.\nDay 25 · Write a line without rushing.\nDay 26 · Give capitals a confident start.\nDay 27 · Practice a favorite sentence.\nDay 28 · Notice how your writing has grown.\nDay 29 · Write a note to someone you love.\nDay 30 · Celebrate your steady practice.' },
  { id: 'number-shapes', category: 'numbers', title: 'Number shapes', description: 'Trace each number, then write it in your own hand.', level: 'Beginner', font: 'Patrick Hand', size: 38, text: '0  0  0  0\n1  1  1  1\n2  2  2  2\n3  3  3  3\n4  5  6  7  8  9' },
  { id: 'count-and-write', category: 'numbers', title: 'Count and write', description: 'Practice number groups and keep the spacing even.', level: 'Beginner', font: 'Caveat', size: 36, text: '1   2   3   4   5\n6   7   8   9   10\n11   12   13   14\n15   16   17   18' },
  { id: 'number-words', category: 'numbers', title: 'Number words', description: 'Take number practice from figures to words.', level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: 'one\ntwo\nthree\nfour\nfive\nten' },
  { id: 'common-words', category: 'words', title: 'Common words', description: 'Build a steady hand with words you see every day.', level: 'Beginner', font: 'Caveat', size: 35, text: 'the\nand\nis\nit\nin\nat\nto\nwe\nyou\ncan' },
  { id: 'everyday-words', category: 'words', title: 'Everyday words', description: 'Practice useful words from home, school, and the world.', level: 'Getting started', font: 'Patrick Hand', size: 34, text: 'morning\nwindow\nfamily\nkindness\ngarden\nnotebook' },
  { id: 'word-patterns', category: 'words', title: 'Letter patterns', description: 'Notice familiar letter pairs as you write each word.', level: 'Growing confidence', font: 'Caveat', size: 34, text: 'little\npeople\nbright\nthought\nthrough\nquiet' },
  { id: 'short-sentences', category: 'sentences', title: 'Short sentences', description: 'Practice spacing and punctuation with simple lines.', level: 'Beginner', font: 'Patrick Hand', size: 30, text: 'I can take my time.\nThe sun is warm.\nWe write one line.' },
  { id: 'kind-words', category: 'sentences', title: 'Kind words', description: 'Copy small reminders that are good to keep close.', level: 'Getting started', font: 'Caveat', size: 32, text: 'You are doing well.\nSmall steps count.\nKeep going gently.' },
  { id: 'copywork', category: 'sentences', title: 'A little copywork', description: 'Stretch out with short, thoughtful lines to copy.', level: 'Growing confidence', font: 'Dancing Script', size: 29, text: 'Take a breath and begin.\nThere is no need to hurry.\nA good line starts with care.' },

  { id: 'lowercase-alphabet', category: 'basics', title: 'Lowercase alphabet a–z', description: 'Practice every lowercase letter, from a through z.', level: 'Beginner', font: 'Patrick Hand', size: 34, text: 'a a a a\nb b b b\nc c c c\nd d d d\ne e e e\nf f f f\ng g g g\nh h h h\ni i i i\nj j j j\nk k k k\nl l l l\nm m m m\nn n n n\no o o o\np p p p\nq q q q\nr r r r\ns s s s\nt t t t\nu u u u\nv v v v\nw w w w\nx x x x\ny y y y\nz z z z' },
  { id: 'abc-letter-forms', category: 'basics', title: 'ABC letter forms', description: 'A–Z in clear groups for first letter-shape practice.', level: 'Beginner', font: 'Patrick Hand', size: 34, text: 'a b c d e\nf g h i j\nk l m n o\np q r s t\nu v w x y z\nA B C D E\nF G H I J\nK L M N O\nP Q R S T\nU V W X Y Z' },
  { id: 'letter-families', category: 'basics', title: 'Letter shape families', description: 'Build control with round, tall, and below-the-line forms.', level: 'Beginner', font: 'Caveat', size: 34, text: 'c o a d g q\ni l t j f\nn m h r b p\nv w x y z\nRound letters\nTall letters\nLetters with tails' },
  { id: 'vowels-and-consonants', category: 'basics', title: 'Vowels & consonants', description: 'Practice the vowels, then meet them in simple groups.', level: 'Beginner', font: 'Patrick Hand', size: 34, text: 'a e i o u\nA E I O U\nba be bi bo bu\nma me mi mo mu\nsa se si so su' },
  { id: 'alphabet-pairs', category: 'basics', title: 'Uppercase & lowercase pairs', description: 'Match each capital to its small-letter partner.', level: 'Beginner', font: 'Patrick Hand', size: 33, text: 'A a   B b   C c   D d\nE e   F f   G g   H h\nI i   J j   K k   L l\nM m   N n   O o   P p\nQ q   R r   S s   T t\nU u   V v   W w   X x\nY y   Z z' },

  { id: 'cursive-lowercase', category: 'cursive', title: 'Cursive lowercase alphabet', description: 'Flow through every lowercase letter in short groups.', level: 'Getting started', font: 'Dancing Script', size: 36, text: 'a b c d e\nf g h i j\nk l m n o\np q r s t\nu v w x y z' },
  { id: 'cursive-capitals', category: 'cursive', title: 'Cursive capitals', description: 'Practice graceful capital forms in easy alphabet groups.', level: 'Getting started', font: 'Dancing Script', size: 35, text: 'A B C D E\nF G H I J\nK L M N O\nP Q R S T\nU V W X Y Z' },
  { id: 'cursive-join-sets', category: 'cursive', title: 'Joined-letter pathways', description: 'Repeat common entry, exit, and bridge-letter joins.', level: 'Getting started', font: 'Dancing Script', size: 34, text: 'in  im  il  it\nan  am  ap  at\non  om  or  ot\nch  sh  th  wh\nbr  cr  dr  tr\nll  le  ly  st\nri  re  ro  ra' },
  { id: 'cursive-loops', category: 'cursive', title: 'Cursive loops & lines', description: 'Warm up with connected loops, waves, and flowing strokes.', level: 'Beginner', font: 'Dancing Script', size: 34, text: 'light loops\nsoft waves\nrising lines\nround curves\nlink and lift\nslow and smooth' },
  { id: 'cursive-phrases', category: 'cursive', title: 'Cursive phrases', description: 'Connect familiar words in short, useful phrases.', level: 'Growing confidence', font: 'Dancing Script', size: 33, text: 'good morning\nthank you\nsee you soon\nwith kind regards\none step at a time\npractice makes progress' },

  { id: 'count-to-twenty', category: 'numbers', title: 'Counting 1 to 20', description: 'Write each number in order and keep a steady size.', level: 'Beginner', font: 'Patrick Hand', size: 36, text: '1   2   3   4   5\n6   7   8   9   10\n11   12   13   14   15\n16   17   18   19   20' },
  { id: 'tens-to-one-hundred', category: 'numbers', title: 'Tens to one hundred', description: 'Practice number sequences in clear, even groups.', level: 'Beginner', font: 'Caveat', size: 36, text: '10   20   30   40\n50   60   70   80\n90   100\n100   90   80   70\n60   50   40   30' },
  { id: 'number-patterns', category: 'numbers', title: 'Skip-counting patterns', description: 'Follow 2s, 5s, and 10s to practice number rhythm.', level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: '2   4   6   8   10\n12   14   16   18   20\n5   10   15   20   25\n30   35   40   45   50\n10   20   30   40   50' },
  { id: 'number-bonds', category: 'numbers', title: 'Number bonds & sums', description: 'Copy simple number facts with tidy spacing.', level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: '1 + 1 = 2\n2 + 3 = 5\n4 + 2 = 6\n5 + 5 = 10\n10 - 1 = 9\n8 - 3 = 5' },
  { id: 'number-words-to-twenty', category: 'numbers', title: 'Number words to twenty', description: 'Practice spelling number names from one to twenty.', level: 'Growing confidence', font: 'Caveat', size: 34, text: 'one   two   three\nfour   five   six\nseven   eight   nine\nten   eleven   twelve\nthirteen   fourteen   fifteen\nsixteen   seventeen   eighteen\nnineteen   twenty' },


  { id: 'sight-words', category: 'words', title: 'First common words', description: 'Practice small, high-frequency words used every day.', level: 'Beginner', font: 'Patrick Hand', size: 35, text: 'a   I   the\nis   in   it\non   to   we\nhe   she   they\nwas   are   you\nfor   and   with' },
  { id: 'short-vowel-words', category: 'words', title: 'Short vowel words', description: 'Write short words and notice their middle sounds.', level: 'Beginner', font: 'Caveat', size: 35, text: 'cat   map   bag\nhen   bed   red\npig   sit   win\nhop   fox   top\ncup   sun   bus' },
  { id: 'long-vowel-words', category: 'words', title: 'Long vowel words', description: 'Practice familiar words with long vowel patterns.', level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: 'make   name   game\nthese   green   sleep\ntime   smile   shine\nhome   stone   those\ncute   music   use' },
  { id: 'home-and-school-words', category: 'words', title: 'Home & school words', description: 'Build fluency with useful words from familiar places.', level: 'Getting started', font: 'Caveat', size: 35, text: 'pencil\nclassroom\nbackpack\nreading\nplayground\nkitchen\nbirthday\nweekend' },
  { id: 'spelling-families', category: 'words', title: 'Word families', description: 'Notice spelling patterns as you move through word groups.', level: 'Growing confidence', font: 'Patrick Hand', size: 34, text: 'cat   hat   mat   sat\npen   ten   hen   den\nlight   night   right\nplay   stay   away\ntrain   brain   chair' },

  { id: 'sentence-building', category: 'sentences', title: 'Sentence practice', description: 'Copy complete thoughts with capitals and punctuation.', level: 'Beginner', font: 'Patrick Hand', size: 31, text: 'I like to learn new things.\nMy letters are growing neat.\nWe can practice every day.\nA little care makes a difference.' },
  { id: 'punctuation-copywork', category: 'sentences', title: 'Capitals & punctuation', description: 'Practice question marks, commas, and sentence endings.', level: 'Getting started', font: 'Caveat', size: 30, text: 'Where is my blue pencil?\nYes, I am ready to write.\nFirst, take a breath. Then begin.\nWhat would you like to learn?' },
  { id: 'paragraph-copywork', category: 'sentences', title: 'Paragraph copywork', description: 'Stretch into longer lines and a short paragraph.', level: 'Growing confidence', font: 'Patrick Hand', size: 27, text: 'Every day gives us a fresh chance to learn. We can slow down, notice each letter, and leave a little room between our words. With patient practice, our writing becomes clearer and more confident.' },
  { id: 'nature-paragraph', category: 'sentences', title: 'A walk in the garden', description: 'Copy a gentle nature paragraph, one phrase at a time.', level: 'Growing confidence', font: 'Dancing Script', size: 27, text: 'The garden is quiet in the morning. A small bird rests beside the flowers. The leaves move softly in the breeze, and the day begins with a little light.' },
  { id: 'daily-journal-lines', category: 'sentences', title: 'Daily journal lines', description: 'Practice complete sentences for a short daily reflection.', level: 'All levels', font: 'Caveat', size: 30, text: 'Today I noticed…\nSomething I enjoyed was…\nOne thing I learned is…\nTomorrow I would like to…' },

  { id: 'mixed-daily-warmup', category: 'mixed', title: 'Daily mixed warm-up', description: 'A useful blend of strokes, letters, words, and one sentence.', level: 'All levels', font: 'Caveat', size: 32, text: 'Soft waves\na e i o u\nM m   N n   R r\nhello   friend   practice\nI can take my time.' },
  { id: 'mixed-alphabet-to-sentence', category: 'mixed', title: 'Letters to sentences', description: 'Move from alphabet shapes to words and a short sentence.', level: 'Beginner', font: 'Patrick Hand', size: 32, text: 'a b c d e\nA B C D E\nmy   name   is\nMy name is written here.\nOne clear letter at a time.' },
  { id: 'mixed-words-and-numbers', category: 'mixed', title: 'Words & numbers', description: 'Switch between everyday words, figures, and number names.', level: 'Getting started', font: 'Caveat', size: 34, text: 'one   two   three\n1   2   3   4   5\nseven   eight   nine\n10   20   30   40\ncount   write   learn' },
  { id: 'mixed-full-workout', category: 'mixed', title: 'Complete handwriting workout', description: 'A balanced practice set of letters, joins, words, and copywork.', level: 'All levels', font: 'Patrick Hand', size: 31, text: 'a b c d e\nA B C D E\nch   sh   th   wh\ncareful   steady   clear\nSmall steps make strong habits.' },
  { id: 'mixed-spelling-copywork', category: 'mixed', title: 'Spelling & copywork mix', description: 'Pair word patterns with sentences for a varied practice page.', level: 'Growing confidence', font: 'Caveat', size: 31, text: 'light   night   right\ntrain   brain   chair\nA bright light fills the room.\nWe learn a little more each day.' },
  { id: 'mixed-seven-day', category: 'mixed', title: '7-day practice sampler', description: 'One small, varied prompt for each day of the week.', level: 'All levels', font: 'Caveat', size: 31, text: 'Day 1 · Trace a few tall lines.\nDay 2 · Practice lowercase vowels.\nDay 3 · Write your favorite word.\nDay 4 · Join two cursive letters.\nDay 5 · Copy a short sentence.\nDay 6 · Write numbers from one to ten.\nDay 7 · Celebrate your practice.' }
];

const categoryNames = { basics: 'Basics', cursive: 'Cursive', numbers: 'Numbers', words: 'Words', sentences: 'Sentences', mixed: 'Mixed practice', own: 'My own text' };
const personalWorkbookKey = 'inkback-workbook-maker-v1';
const handwritingFonts = ['Caveat', 'Patrick Hand', 'Dancing Script', 'Homemade Apple'];
const fontControl = $('#handwriting-font');
const textControl = $('#practice-text');
const sizeControl = $('#letter-size');
const lineControl = $('#line-style');
const traceControl = $('#trace-style');
const guideRows = $('#guide-rows');
const repeatControl = $('#repeat-count');
const nameControl = $('#learner-name');
const dateControl = $('#practice-date');
const showNameControl = $('#show-name');
const showDateControl = $('#show-date');
const previewPages = $('#preview-pages');
const makerStatus = $('#maker-status');
const personalSaveStatus = $('#personal-save-status');
const printButton = $('#print-workbook');
const pageCountLabel = $('#preview-page-count');
const resultGrid = $('#workbook-grid');
const searchInput = $('#workbook-search');
const libraryCount = $('#library-count');
const emptyLibrary = $('#empty-library');
let selectedFilter = 'all';
let workbookTitle = 'My own practice';
let previewVersion = 0;

function readPersonalWorkbook(raw) {
  try {
    const saved = JSON.parse(raw ?? localStorage.getItem(personalWorkbookKey) ?? 'null');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return null;
    return {
      title: typeof saved.title === 'string' ? saved.title.slice(0, 60) : 'My own practice',
      text: typeof saved.text === 'string' ? saved.text.slice(0, 700) : '',
      font: handwritingFonts.includes(saved.font) ? saved.font : 'Caveat',
      size: Math.max(20, Math.min(52, Number(saved.size) || 34)),
      lineStyle: ['four-line', 'ruled', 'blank'].includes(saved.lineStyle) ? saved.lineStyle : 'four-line',
      traceStyle: ['dark', 'light', 'dotted', 'empty'].includes(saved.traceStyle) ? saved.traceStyle : 'light',
      guideRows: saved.guideRows === 'first' ? 'first' : 'all',
      repeats: [1, 2, 3, 4, 5].includes(Number(saved.repeats)) ? String(saved.repeats) : '3',
      name: typeof saved.name === 'string' ? saved.name.slice(0, 40) : '',
      date: typeof saved.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.date) ? saved.date : '',
      showName: typeof saved.showName === 'boolean' ? saved.showName : true,
      showDate: typeof saved.showDate === 'boolean' ? saved.showDate : true
    };
  } catch (error) {
    return null;
  }
}

function currentSheet() {
  return {
    title: workbookTitle,
    text: textControl.value.slice(0, 700),
    font: fontControl.value,
    size: Number(sizeControl.value),
    lineStyle: lineControl.value,
    traceStyle: traceControl.value,
    guideRows: guideRows.value,
    repeats: Number(repeatControl.value),
    name: nameControl.value.slice(0, 40),
    date: dateControl.value,
    showName: showNameControl.checked,
    showDate: showDateControl.checked
  };
}

function savePersonalWorkbook() {
  try {
    localStorage.setItem(personalWorkbookKey, JSON.stringify(currentSheet()));
  } catch (error) {
    personalSaveStatus.textContent = 'This browser could not save the workbook. Export or print it before leaving this page.';
  }
}

function applyPersonalWorkbook(saved) {
  if (!saved) return;
  workbookTitle = saved.title || 'My own practice';
  textControl.value = saved.text;
  fontControl.value = saved.font;
  sizeControl.value = String(saved.size);
  lineControl.value = saved.lineStyle;
  traceControl.value = saved.traceStyle;
  guideRows.value = saved.guideRows;
  repeatControl.value = saved.repeats;
  nameControl.value = saved.name;
  dateControl.value = saved.date;
  showNameControl.checked = saved.showName;
  showDateControl.checked = saved.showDate;
  updateLearnerFields();
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeThumbnail(workbook) {
  const category = workbook.category || 'own';
  const cover = element('div', 'workbook-thumbnail');
  cover.dataset.category = category;
  cover.setAttribute('aria-hidden', 'true');
  const ns = 'http://www.w3.org/2000/svg';
  const picture = document.createElementNS(ns, 'svg');
  const illustration = document.createElementNS(ns, 'use');
  illustration.setAttribute('href', './covers.svg#' + category);
  picture.append(illustration);
  const sample = element('span', 'cover-sample', workbook.text.split('\n')[0]);
  sample.style.fontFamily = '"' + (workbook.font || 'Caveat') + '", cursive';
  cover.append(picture, sample);
  return cover;
}

function makeCard(workbook) {
  const card = element('article', 'workbook-card');
  card.append(makeThumbnail(workbook));
  card.draggable = true;
  card.addEventListener('dragstart', event => {
    event.dataTransfer.setData('application/x-inkback', workbook.id);
    event.dataTransfer.effectAllowed = 'copy';
  });
  const add = element('button', 'add-book', '+');
  add.type = 'button';
  add.setAttribute('aria-label', 'Add ' + workbook.title + ' to collection');
  add.addEventListener('click', () => addBook(workbook));
  card.append(add);
  const copy = element('div', 'card-copy');
  copy.append(element('p', 'card-category', categoryNames[workbook.category]));
  copy.append(element('h3', '', workbook.title));
  copy.append(element('p', 'card-description', workbook.description));
  const meta = element('p', 'card-meta');
  const practiceLines = workbook.text.split(/\r?\n/).filter(line => line.trim()).length;
  meta.append(element('span', '', `${practiceLines} ${practiceLines === 1 ? 'practice line' : 'practice lines'}`));
  meta.append(element('span', '', workbook.level));
  copy.append(meta);
  const button = element('button', 'button button-outline card-load', 'Open in A4 maker');
  button.type = 'button';
  button.setAttribute('aria-label', `Open ${workbook.title} in the A4 maker to personalize, print, or save as PDF`);
  button.append(element('span', '', ' ↗'));
  button.addEventListener('click', () => loadWorkbook(workbook));
  copy.append(button);
  card.append(copy);
  return card;
}

const collection = [];
const drop = $('#combine-drop');
const counter = $('#combine-count');

function collectionText() {
  return collection.map(book => book.text).join('\n');
}

function updateCollection() {
  const length = collectionText().length;
  $('#combine-open').disabled = !length;
  $('#combine-clear').hidden = !length;
  counter.textContent = length
    ? collection.length + ' selected · ' + length + ' / 700 characters'
    : 'Drag a book here or tap + on a cover.';
  drop.title = collection.map(book => book.title).join(', ');
}

function addBook(book) {
  if (!book) return;
  if (collection.includes(book)) {
    counter.textContent = 'Already added · ' + book.title;
    return;
  }
  collection.push(book);
  if (collectionText().length > textControl.maxLength) {
    collection.pop();
    counter.textContent = 'Too long to combine. Open this book separately.';
    return;
  }
  updateCollection();
}

$('#combine-clear').addEventListener('click', () => {
  collection.length = 0;
  updateCollection();
});

$('#combine-open').addEventListener('click', () => {
  if (!collection.length) return;
  loadWorkbook({ ...collection[0], title: 'My collection', text: collectionText() });
});

function acceptDrop(target, callback) {
  target.addEventListener('dragover', event => {
    event.preventDefault();
    target.classList.add('dragging');
  });
  target.addEventListener('dragleave', () => target.classList.remove('dragging'));
  target.addEventListener('drop', event => {
    event.preventDefault();
    target.classList.remove('dragging');
    callback(event.dataTransfer);
  });
}

acceptDrop(drop, data => {
  const id = data.getData('application/x-inkback');
  addBook(workbooks.find(book => book.id === id));
});

const sheetStatus = $('#sheet-status');
function openText(words) {
  if (!words.trim() || words.length > textControl.maxLength) {
    sheetStatus.textContent = 'Use 1 to 700 characters. Your sheet has not changed.';
    return;
  }
  textControl.value = words;
  textControl.dispatchEvent(new Event('input', { bubbles: true }));
  sheetStatus.textContent = 'Text imported.';
}

async function openFile(file) {
  if (!file) return;
  try {
    if (file.size > 64000) throw new Error();
    const raw = await file.text();
    if (/\.txt$/i.test(file.name)) return openText(raw);
    const data = JSON.parse(raw);
    if (data.format !== 'inkback-sheet' || typeof data.text !== 'string' || data.text.length > 700) {
      throw new Error();
    }
    applyPersonalWorkbook(readPersonalWorkbook(raw));
    updatePreview();
    savePersonalWorkbook();
    sheetStatus.textContent = 'Workbook opened.';
  } catch {
    sheetStatus.textContent = 'Choose an Inkback editable sheet or a short .txt file.';
  }
}

$('#sheet-file').addEventListener('change', event => {
  openFile(event.target.files[0]);
  event.target.value = '';
});
acceptDrop(textControl, data => {
  if (data.files.length) return openFile(data.files[0]);
  const book = workbooks.find(item => item.id === data.getData('application/x-inkback'));
  if (book) loadWorkbook(book);
  else openText(data.getData('text/plain'));
});

$('#download-sheet').addEventListener('click', () => {
  const content = JSON.stringify({ format: 'inkback-sheet', ...currentSheet() });
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'inkback-sheet.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function focusCustomMaker() {
  $('#workbook-maker').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  textControl.focus({ preventScroll: true });
  textControl.select();
}

function makeCustomCard() {
  const workbook = { title: 'Your words, your workbook', text: 'Name · word · sentence' };
  const card = element('article', 'workbook-card custom-workbook-card');
  card.append(makeThumbnail(workbook));
  const copy = element('div', 'card-copy');
  copy.append(element('p', 'card-category', 'Your own text'));
  copy.append(element('h3', '', 'Make a custom workbook'));
  copy.append(element('p', 'card-description', 'Practice any letters, name, words, sentences, or paragraph. Your text stays in this browser.'));
  const meta = element('p', 'card-meta');
  meta.append(element('span', '', 'Up to 700 characters'));
  meta.append(element('span', '', 'Live A4 preview'));
  copy.append(meta);
  const button = element('button', 'button button-primary card-load', 'Start with my own text');
  button.type = 'button';
  button.addEventListener('click', focusCustomMaker);
  copy.append(button);
  card.append(copy);
  return card;
}

function updateLibrary() {
  const rawQuery = searchInput.value.trim();
  const query = rawQuery.toLocaleLowerCase();
  const customSearchText = 'your words your workbook make a custom workbook my own text custom personal page practice any arbitrary text letters name words sentences paragraph paragraphs 700 characters live a4 preview';
  const shown = selectedFilter === 'own'
    ? []
    : workbooks.filter(workbook => {
      const matchesCollection = selectedFilter === 'all' || selectedFilter === workbook.category;
      const searchable = `${workbook.title} ${workbook.description} ${workbook.level} ${categoryNames[workbook.category]} ${workbook.text}`.toLocaleLowerCase();
      return matchesCollection && (!query || searchable.includes(query));
    });
  const showCustomOption = selectedFilter === 'own' && (!query || customSearchText.includes(query));
  const cards = selectedFilter === 'own' ? (showCustomOption ? [makeCustomCard()] : []) : shown.map(makeCard);
  resultGrid.replaceChildren(...cards);
  emptyLibrary.hidden = cards.length > 0;

  if (selectedFilter === 'own') {
    libraryCount.textContent = showCustomOption
      ? `1 custom workbook option${query ? ` matching “${rawQuery}”` : ' · use any text up to 700 characters'}`
      : `No custom workbook option matching “${rawQuery}”`;
  } else {
    const total = selectedFilter === 'all' ? workbooks.length : workbooks.filter(workbook => workbook.category === selectedFilter).length;
    const collection = selectedFilter === 'all' ? 'workbooks' : `${categoryNames[selectedFilter]} workbooks`;
    libraryCount.textContent = `${shown.length} of ${total} ${collection}${query ? ` matching “${rawQuery}”` : ''}`;
  }

  if (!cards.length) {
    if (selectedFilter === 'own' && !query) {
      $('#empty-title').textContent = 'Your own text is ready when you are.';
      $('#empty-copy').textContent = 'Type any letters, name, word, sentence, or paragraph in the custom maker below.';
    } else {
      $('#empty-title').textContent = 'No workbook found just yet.';
      $('#empty-copy').textContent = selectedFilter === 'own'
        ? 'Try a different search, or clear the search to see the custom workbook option.'
        : query ? 'Try a shorter search or choose another collection.' : 'Try another collection, or make a page with your own words.';
    }
  }
}

$$('[data-filter-count]').forEach(count => {
  const filter = count.dataset.filterCount;
  const total = filter === 'all' ? workbooks.length : filter === 'own' ? 1 : workbooks.filter(workbook => workbook.category === filter).length;
  count.textContent = String(total);
});
$('#workbook-total').textContent = String(workbooks.length);

$$('.filter-chip').forEach(button => button.addEventListener('click', () => {
  selectedFilter = button.dataset.filter;
  $$('.filter-chip').forEach(chip => {
    const active = chip === button;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
  updateLibrary();
}));
searchInput.addEventListener('input', updateLibrary);

function loadWorkbook(workbook) {
  workbookTitle = workbook.title;
  textControl.value = workbook.text;
  fontControl.value = workbook.font;
  sizeControl.value = String(workbook.size);
  lineControl.value = workbook.category === 'basics' || workbook.category === 'numbers' ? 'four-line' : 'ruled';
  traceControl.value = workbook.category === 'basics' ? 'light' : 'dotted';
  guideRows.value = 'all';
  repeatControl.value = workbook.category === 'basics' ? '4' : '3';
  showNameControl.checked = true;
  showDateControl.checked = true;
  updateLearnerFields();
  updatePreview();
  makerStatus.textContent = `${workbook.title} is ready to personalize. You can change any setting before printing.`;
  savePersonalWorkbook();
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

function getLayout() {
  return window.InkbackTracing.layout(fontControl.value, Number(sizeControl.value));
}

function getPrompts() {
  return getLayout().wrap(textControl.value);
}

function groupPrompts(prompts) {
  const size = Number(sizeControl.value);
  const repeats = Number(repeatControl.value);
  const lineHeightMm = Math.max(9, size * 0.2646 * 1.3);
  const maxPageContent = 210;
  const groups = [];
  let group = [];
  let usedHeight = 0;
  prompts.forEach(prompt => {
    const activityHeight = 12 + repeats * lineHeightMm;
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
  const layout = getLayout();
  prompts.forEach((prompt, index) => {
    const activity = element('section', 'activity-block');
    const label = element('p', 'activity-label');
    label.append(element('span', 'activity-number', `${String(index + 1).padStart(2, '0')}.`));
    label.append(element('span', 'activity-prompt', prompt));
    activity.append(label);
    const lanes = element('div', 'practice-lanes');
    for (let line = 0; line < repeats; line += 1) {
      const practiceLine = element('div', 'practice-line');
      if (traceControl.value !== 'empty' && (line === 0 || guideRows.value === 'all')) {
        layout.fill(practiceLine, prompt);
      }
      lanes.append(practiceLine);
    }
    activity.append(lanes);
    activityList.append(activity);
  });
  page.append(activityList);
  return page;
}

// Scale the entire sheet for small screens, preserving printed line breaks.
function scalePreview() {
  const scale = Math.min(1, previewPages.clientWidth / (210 * 96 / 25.4));
  previewPages.style.setProperty('--sheet-scale', scale);
}
new ResizeObserver(scalePreview).observe(previewPages);
scalePreview();

function appendSheet(sheet) {
  const frame = element('div', 'sheet-frame');
  frame.append(sheet);
  previewPages.append(frame);
}

function updatePreview() {
  guideRows.disabled = traceControl.value === 'empty' || repeatControl.value === '1';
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
    const artwork = element('img', 'empty-art');
    artwork.src = './books.svg';
    artwork.alt = '';
    page.append(artwork);
    page.append(element('div', 'empty-preview-note', 'Add a word or a short sentence to see your A4 practice page.'));
    appendSheet(page);
    pageCountLabel.textContent = 'Waiting for your words';
    makerStatus.textContent = 'Your preview is ready when you are. Add a word or sentence above.';
    return;
  }
  const face = sizeControl.value + 'px "' + fontControl.value + '"';
  if (document.fonts && !document.fonts.check(face, textControl.value)) {
    document.fonts.load(face, textControl.value).then(() => {
      if (previewVersion === version && document.fonts.check(face, textControl.value)) updatePreview();
    }).catch(() => { makerStatus.textContent = 'Using a fallback font. Reload to retry.'; });
  }
  const pages = groupPrompts(prompts);
  pages.forEach((group, index) => appendSheet(buildPage(group, index + 1, pages.length)));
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
  savePersonalWorkbook();
}));
[fontControl, sizeControl, lineControl, traceControl, repeatControl, guideRows].forEach(input => input.addEventListener('input', () => {
  updatePreview();
  savePersonalWorkbook();
}));
showNameControl.addEventListener('change', () => { updateLearnerFields(); updatePreview(); savePersonalWorkbook(); });
showDateControl.addEventListener('change', () => { updateLearnerFields(); updatePreview(); savePersonalWorkbook(); });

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
  guideRows.value = 'all';
  repeatControl.value = '3';
  showNameControl.checked = true;
  showDateControl.checked = true;
  setToday();
  updateLearnerFields();
  updatePreview();
  savePersonalWorkbook();
  textControl.focus();
});

// The parent-provided backup script can use these controls. Keep updates in sync after a restore.
document.addEventListener('backup:restored', () => {
  applyPersonalWorkbook(readPersonalWorkbook());
  updateLearnerFields();
  updatePreview();
});

setToday();
applyPersonalWorkbook(readPersonalWorkbook());
updateLearnerFields();
const incoming = window.InkbackDrafts.take('workbook');
if (incoming) {
  textControl.value = incoming.message;
  workbookTitle = incoming.source === 'home' ? 'My own practice' : 'A page from Scan';
  if (incoming.source === 'journey' && Number.isInteger(incoming.day)) {
    workbookTitle = 'Day ' + incoming.day + ' practice';
    guideRows.value = 'all';
    traceControl.value = 'light';
    repeatControl.value = [3, 4, 5].includes(incoming.repeats) ? String(incoming.repeats) : '4';
    lineControl.value = incoming.goal === 'faster' ? 'ruled' : 'four-line';
    sizeControl.value = [26, 32, 40].includes(incoming.size) ? String(incoming.size) : '32';
  }
  if (handwritingFonts.includes(incoming.font)) fontControl.value = incoming.font;
}
updateLibrary();
updatePreview();
})();
