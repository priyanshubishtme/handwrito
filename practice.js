// The workshop keeps lesson progress and worksheet content only in this browser.
const wordsInput = document.querySelector('#practice-words');
const titleInput = document.querySelector('#worksheet-title-input');
const fontInput = document.querySelector('#practice-font');
const pageSizeInput = document.querySelector('#practice-page-size');
const guideStyleInput = document.querySelector('#practice-guide-style');
const guideSizeInput = document.querySelector('#practice-guide-size');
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
const sheetTitle = document.querySelector('#worksheet-title');
const instruction = document.querySelector('#worksheet-instruction');
const caption = document.querySelector('#preview-caption');
const pageRule = document.querySelector('#practice-page-rule');
const courseButtons = [...document.querySelectorAll('.course-option')];
const lessonGrid = document.querySelector('#workshop-lessons');
const courseLevel = document.querySelector('#course-level');
const courseTitle = document.querySelector('#course-title');
const courseDescription = document.querySelector('#course-description');
const progressLabel = document.querySelector('#course-progress-label');
const courseProgress = document.querySelector('#course-progress');

const fonts = {
  'Caveat': '"Caveat", cursive', 'Patrick Hand': '"Patrick Hand", cursive',
  'Indie Flower': '"Indie Flower", cursive', 'Dancing Script': '"Dancing Script", cursive',
  'Architects Daughter': '"Architects Daughter", cursive', 'Gochi Hand': '"Gochi Hand", cursive',
  'Handlee': '"Handlee", cursive', 'Reenie Beanie': '"Reenie Beanie", cursive', 'Kalam': '"Kalam", cursive'
};
const courses = {
  print: {
    level: 'A GENTLE START', title: 'Clear print',
    description: 'Get comfortable with letter shape and size before you move into words and a full sentence.',
    font: 'Patrick Hand', lessons: [
      { title: 'Loosen up', focus: 'Start with an easy, repeated shape.', prompt: 'oooo oooo\nllll llll', routine: 'Write each row slowly. Keep your hand comfortable; stop if it feels tired.' },
      { title: 'Keep letters steady', focus: 'Notice one letter at a time.', prompt: 'a a a a a\nm m m m m', routine: 'Trace the model once, cover it, copy it, then compare the size and shape.' },
      { title: 'Find the writing line', focus: 'Let the lower parts of letters sit on the baseline.', prompt: 'little letters\nsit on the line', routine: 'Use the guide as a reference. Look for letters that float above or fall below it.' },
      { title: 'Make a clear sentence', focus: 'Bring the same letter shapes into a short thought.', prompt: 'A clear line is a kind one.', routine: 'Read the sentence first. Copy it, then circle one letter you made consistently.' }
    ]
  },
  flow: {
    level: 'SLOW, CONNECTED PRACTICE', title: 'Find your flow',
    description: 'Use a flowing model to practice a relaxed pace, repeatable curves, and connected-looking words.',
    font: 'Dancing Script', lessons: [
      { title: 'Warm up the curves', focus: 'Repeat a comfortable curve before writing words.', prompt: 'o o o o o\nu u u u u', routine: 'Trace the model, then copy it. Keep the movement easy rather than making the loops decorative.' },
      { title: 'Follow the rhythm', focus: 'Keep the height and slant similar from one letter to the next.', prompt: 'over and under\nround and around', routine: 'Write one word at a time. Pause between words and compare their letter height.' },
      { title: 'Give words room', focus: 'Let letters flow without losing clear word spaces.', prompt: 'a gentle rhythm\nclear spaces', routine: 'Copy the phrase once, then rewrite it with an easy-to-see gap between each word.' },
      { title: 'Write a whole thought', focus: 'Carry an even rhythm into a short sentence.', prompt: 'A quiet hand can leave a lasting note.', routine: 'Read it aloud, copy it at a comfortable pace, and choose one detail to notice.' }
    ]
  },
  notes: {
    level: 'WORDS FOR EVERYDAY', title: 'Everyday notes',
    description: 'Practice with the kind of writing you actually use: a greeting, a useful line, and a sign-off.',
    font: 'Caveat', lessons: [
      { title: 'A simple greeting', focus: 'Start a note with letters that are easy to read.', prompt: 'Dear friend,\nHello there,', routine: 'Try a greeting you might really use. Keep the capital letter clear and the rest relaxed.' },
      { title: 'A thought in one line', focus: 'Copy a short, familiar sentence.', prompt: 'I thought of you today.', routine: 'Read the sentence first, then copy it. Look for spaces that make every word distinct.' },
      { title: 'A warm sign-off', focus: 'Give the last line the same care as the first.', prompt: 'With care,\nYour name', routine: 'Write a sign-off and your name. Compare the size of the capital letters.' },
      { title: 'Make it personal', focus: 'Bring a complete little message together.', prompt: 'Thank you for being here.', routine: 'Use the line as a model or replace it with a message of your own.' }
    ]
  }
};
const progressKey = 'inkback-workshop-progress-v1';
let selectedCourse = 'print';
let progress = {};
let previousDraftWasValid = true;
let fontRequest = 0;

try {
  progress = JSON.parse(localStorage.getItem(progressKey) || '{}');
} catch (error) {
  progress = {};
}

function validDraft() {
  const phrases = wordsInput.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!phrases.length) return { error: 'Add at least one word or short sentence to make a worksheet.' };
  if (phrases.length > 4) return { error: 'Use up to 4 items. Remove an extra line to continue.' };
  if (phrases.some(phrase => Array.from(phrase).length > 40)) return { error: 'Keep each item to 40 characters or fewer so it fits on the printed page.' };
  return { phrases };
}

function updateCourseProgress() {
  const done = progress[selectedCourse] || [];
  const count = done.length;
  courseProgress.max = courses[selectedCourse].lessons.length;
  courseProgress.value = count;
  progressLabel.textContent = `${count} of ${courseProgress.max} lessons practiced`;
}

function makeLessonCard(lesson, index) {
  const done = (progress[selectedCourse] || []).includes(index);
  const card = document.createElement('article');
  card.className = `lesson-card${done ? ' is-complete' : ''}`;
  const head = document.createElement('div');
  head.className = 'lesson-card-head';
  const number = document.createElement('span');
  number.className = 'lesson-number';
  number.textContent = `LESSON ${String(index + 1).padStart(2, '0')}`;
  const mark = document.createElement('span');
  mark.className = 'lesson-mark';
  mark.textContent = done ? 'PRACTICED ✓' : 'A FEW MINUTES';
  head.append(number, mark);
  const title = document.createElement('h3');
  title.textContent = lesson.title;
  const focus = document.createElement('p');
  focus.className = 'lesson-focus';
  focus.textContent = lesson.focus;
  const routine = document.createElement('p');
  routine.className = 'lesson-routine';
  routine.textContent = lesson.routine;
  const sample = document.createElement('p');
  sample.className = 'lesson-sample';
  sample.textContent = lesson.prompt.replace(/\n/g, ' / ');
  sample.lang = selectedCourse === 'notes' ? 'en' : 'en';
  const actions = document.createElement('div');
  actions.className = 'lesson-actions';
  const useButton = document.createElement('button');
  useButton.type = 'button';
  useButton.className = 'lesson-use button button-outline';
  useButton.textContent = 'Use this exercise';
  useButton.addEventListener('click', () => {
    wordsInput.value = lesson.prompt;
    fontInput.value = courses[selectedCourse].font;
    updatePreview();
    prepareSelectedFont();
    document.querySelector('#worksheet-maker').scrollIntoView({ behavior: 'smooth', block: 'start' });
    wordsInput.focus({ preventScroll: true });
  });
  const doneButton = document.createElement('button');
  doneButton.type = 'button';
  doneButton.className = 'lesson-complete text-button';
  doneButton.setAttribute('aria-pressed', String(done));
  doneButton.textContent = done ? 'Mark not practiced' : 'I practiced this';
  doneButton.addEventListener('click', () => toggleLesson(index));
  actions.append(useButton, doneButton);
  card.append(head, title, focus, routine, sample, actions);
  return card;
}

function renderCourse(courseId) {
  selectedCourse = courseId;
  const course = courses[courseId];
  courseButtons.forEach(button => {
    const active = button.dataset.course === courseId;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  courseLevel.textContent = course.level;
  courseTitle.textContent = course.title;
  courseDescription.textContent = course.description;
  const fragment = document.createDocumentFragment();
  course.lessons.forEach((lesson, index) => fragment.append(makeLessonCard(lesson, index)));
  lessonGrid.replaceChildren(fragment);
  updateCourseProgress();
}

function toggleLesson(index) {
  const done = new Set(progress[selectedCourse] || []);
  if (done.has(index)) done.delete(index);
  else done.add(index);
  progress[selectedCourse] = [...done].sort((a, b) => a - b);
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  } catch (error) {
    status.textContent = 'This browser could not save your lesson progress. You can still use the workshop without saving it.';
  }
  renderCourse(selectedCourse);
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
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}
function makeGuide(className, fontStack, phrase) {
  const guide = document.createElement('div');
  guide.className = `writing-guide ${className}`;
  guide.setAttribute('aria-hidden', 'true');
  if (className === 'trace-row') {
    const model = document.createElement('span');
    model.className = 'trace-copy';
    model.textContent = phrase;
    model.style.fontFamily = fontStack;
    guide.append(model);
  }
  return guide;
}
function renderActivities(phrases) {
  const repetitions = Number(repetitionsInput.value);
  const showTrace = traceInput.checked;
  const fontStack = fonts[fontInput.value] || fonts['Patrick Hand'];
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
    if (showTrace) guides.append(makeGuide('trace-row', fontStack, phrase));
    for (let line = 0; line < repetitions; line += 1) guides.append(makeGuide('blank-row'));
    activity.append(heading, guides);
    fragment.append(activity);
  });
  activities.replaceChildren(fragment);
}

function updatePreview() {
  const draft = validDraft();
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
  sheet.dataset.guideStyle = guideStyleInput.value;
  sheet.dataset.guideSize = guideSizeInput.value;
  sheetName.textContent = nameInput.value.trim();
  sheetDate.textContent = formatDate(dateInput.value);
  sheetTitle.textContent = titleInput.value.trim() || 'My practice page';
  instruction.textContent = traceInput.checked ? 'Trace the model, then copy it on the guide lines.' : 'Use the guide lines to practice each word or sentence.';
  renderActivities(draft.phrases);
  if (!previousDraftWasValid) status.textContent = 'That looks good. Your preview is ready to print or save as a PDF.';
  previousDraftWasValid = true;
}

courseButtons.forEach(button => button.addEventListener('click', () => renderCourse(button.dataset.course)));
[wordsInput, titleInput, nameInput, dateInput].forEach(input => input.addEventListener('input', updatePreview));
[pageSizeInput, guideStyleInput, guideSizeInput, repetitionsInput, traceInput].forEach(input => input.addEventListener('change', updatePreview));
fontInput.addEventListener('change', () => { updatePreview(); prepareSelectedFont(); });

async function prepareSelectedFont() {
  const request = ++fontRequest;
  const draft = validDraft();
  if (draft.error) { printButton.disabled = true; return; }
  printButton.disabled = true;
  status.textContent = `Loading ${fontInput.value} for a clear printed model…`;
  try {
    const faces = await document.fonts.load(`28px "${fontInput.value}"`, draft.phrases.join(' '));
    await document.fonts.ready;
    if (request !== fontRequest) return;
    const latestDraft = validDraft();
    if (latestDraft.error) { status.textContent = latestDraft.error; printButton.disabled = true; return; }
    status.textContent = faces.length ? 'Your preview and selected handwriting are ready to print.' : `${fontInput.value} could not load. A browser handwriting fallback is ready.`;
    printButton.disabled = false;
  } catch (error) {
    if (request !== fontRequest) return;
    const latestDraft = validDraft();
    status.textContent = latestDraft.error || 'The selected Google Font could not load. Check your connection; you can still print with a browser fallback.';
    printButton.disabled = Boolean(latestDraft.error);
  }
}

printButton.addEventListener('click', () => {
  const draft = validDraft();
  if (draft.error) { updatePreview(); wordsInput.focus(); return; }
  syncPageSize();
  status.textContent = 'In the print dialog, choose a printer or select “Save as PDF.”';
  window.print();
});

renderCourse(selectedCourse);
updatePreview();
prepareSelectedFont();
