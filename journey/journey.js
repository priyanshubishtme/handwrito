// This page keeps its progress in this browser. It does not send practice data to a server.
(() => {
  const stateKey = 'inkback.journey.v1';
  const mediaPrefix = 'inkback:journey:v1';
  const todayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  // Each lesson has one continuous SVG path so a single pen movement can be replayed.
  const lessons = [
    {
      id: 1,
      title: 'Grip, posture + basic strokes',
      overview: 'Settle into a position that lets your hand move without strain. A relaxed grip and a few steady lines make a comfortable base for everything that follows.',
      instruction: 'Move from your shoulder or forearm for a long, easy line.',
      focus: 'Sit comfortably, loosen your fingers, and draw a slow line without pressing hard.',
      path: 'M24 83 C62 82 88 80 126 79 S184 78 216 76',
      mistakes: ['Squeezing the pen until your fingers tire.', 'Leaning close or twisting your wrist to reach the line.', 'Rushing the first few strokes.']
    },
    {
      id: 2,
      title: 'Lowercase grouped shapes',
      overview: 'Build lowercase letters from a few familiar movement families: round shapes, tall stems, and small arches. Practising a group at a time makes size and rhythm easier to notice.',
      instruction: 'Trace one easy oval, then let it flow into a small arch.',
      focus: 'Make a row of round letters, then a row of short arches. Keep them a similar height.',
      path: 'M111 83 C74 83 56 69 58 48 C60 27 91 23 109 38 C126 52 119 73 109 82 C98 93 79 83 83 67 C87 52 107 47 125 54 C145 62 158 71 174 74 C190 78 204 77 217 75',
      mistakes: ['Making round letters too narrow or too large beside their neighbours.', 'Lifting the pen when a relaxed continuous movement feels comfortable.', 'Pressing harder at the top of each curve.']
    },
    {
      id: 3,
      title: 'Capitals + numbers',
      overview: 'Give capitals and numbers a clear, steady shape without making them overpower the rest of the line. A little space around each one helps the whole page feel open.',
      instruction: 'Start at the top and let one connected path make a simple capital shape.',
      focus: 'Write a few names and numbers slowly. Keep capitals clear and comfortably sized.',
      path: 'M37 90 L83 28 L121 88 M57 63 L105 63 C128 63 141 51 137 39 C132 24 105 26 99 42 C90 67 119 82 149 77 C173 72 188 61 207 42',
      mistakes: ['Making every capital much taller than it needs to be.', 'Crowding numbers or punctuation into the next word.', 'Changing the slant halfway through a line.']
    },
    {
      id: 4,
      title: 'Joins',
      overview: 'Let connected writing feel like a comfortable path, not a race. Practise smooth links between letters while allowing yourself to lift the pen whenever a join feels awkward.',
      instruction: 'Keep the movement light as one letter eases into the next.',
      focus: 'Try a few short, familiar joins. Aim for an even rhythm, not maximum speed.',
      path: 'M22 77 C34 77 35 44 49 44 C63 44 52 80 66 80 C80 80 79 40 94 40 C109 40 99 76 113 76 C127 76 129 48 143 48 C157 48 150 78 164 78 C179 78 181 55 198 55 C207 55 211 62 218 66',
      mistakes: ['Forcing every pair of letters into a join.', 'Pulling the next letter so close that it loses its shape.', 'Speeding up before the movement feels familiar.']
    },
    {
      id: 5,
      title: 'Words + spacing',
      overview: 'Comfortable spaces make words easier to read at a glance. Notice the small gaps between letters and the slightly bigger pause between one word and the next.',
      instruction: 'Let the pen pause gently between two short words.',
      focus: 'Write a short phrase twice. Leave a clear, similar gap between each word.',
      path: 'M22 68 C43 68 48 52 61 52 C75 52 67 77 82 77 C96 77 102 54 116 54 C125 54 128 62 134 67 C148 67 153 49 167 49 C181 49 173 77 190 77 C202 77 207 69 218 67',
      mistakes: ['Leaving no breathing room between separate words.', 'Making spaces so wide that a word looks split.', 'Changing letter size to fill the end of a line.']
    },
    {
      id: 6,
      title: 'Sentences + paragraphs',
      overview: 'Bring your letters together in a thought that sounds like you. A steady baseline, useful punctuation, and a little room at the start of a paragraph can make longer writing feel calm.',
      instruction: 'Carry one gentle rhythm from the first word to the last.',
      focus: 'Copy one short sentence, then add a second line with a small paragraph indent.',
      path: 'M20 74 C35 73 39 45 52 45 C65 45 57 74 70 74 C83 74 89 51 103 51 C117 51 111 75 126 75 C140 75 145 54 159 54 C173 54 169 75 183 75 C198 75 204 62 218 60',
      mistakes: ['Letting the last words get smaller as the line fills up.', 'Drifting above or below the writing line.', 'Forgetting that a short pause can make a long sentence easier.']
    },
    {
      id: 7,
      title: 'A real letter',
      overview: 'Use the movements you have explored to write a note that matters to you. It can be a thank-you, a hello, or a few words you want to remember.',
      instruction: 'Give one word a soft flourish, then finish in your everyday hand.',
      focus: 'Write a small real note. Keep it personal, legible, and comfortably yours.',
      path: 'M23 79 C38 79 44 52 58 52 C74 52 63 82 80 82 C96 82 101 37 119 37 C139 37 120 85 143 85 C163 85 157 56 175 56 C192 56 188 78 218 72',
      mistakes: ['Trying to make the whole note look like a handwriting sample.', 'Overworking a flourish until it feels uncomfortable.', 'Judging today’s page against someone else’s style.']
    }
  ];

  const goalTips = {
    neater: [
      'Neater-writing focus: aim for a relaxed, repeatable movement rather than a perfect line.',
      'Neater-writing focus: compare the height of a few familiar letters, not every tiny detail.',
      'Neater-writing focus: give capitals and numerals enough room to stay clear.',
      'Neater-writing focus: keep useful joins smooth, and lift the pen when that helps.',
      'Neater-writing focus: look for a comfortable, repeatable gap between words.',
      'Neater-writing focus: leave a little space at the edge of each line.',
      'Neater-writing focus: a real note is a lovely place to use your clearer shapes.'
    ],
    cursive: [
      'Cursive focus: let your fingers stay soft and begin with a few low-pressure curves.',
      'Cursive focus: round shapes and arches are useful building blocks for connected writing.',
      'Cursive focus: keep capitals distinct; not every capital needs a connecting flourish.',
      'Cursive focus: a comfortable link matters more than joining every single letter.',
      'Cursive focus: keep joins flowing while leaving a clear pause between words.',
      'Cursive focus: find a steady rhythm that carries across a whole sentence.',
      'Cursive focus: add only the flourishes that still feel natural in your note.'
    ],
    faster: [
      'Everyday-pace focus: loosen your grip first; comfort is a better start than rushing.',
      'Everyday-pace focus: familiar shapes can become quicker with small, easy repetitions.',
      'Everyday-pace focus: make numbers and capitals simple enough to write without hesitation.',
      'Everyday-pace focus: practise just a few joins at a time, then let the rhythm settle.',
      'Everyday-pace focus: even word spaces help you keep a line moving without rereading.',
      'Everyday-pace focus: take a breath at punctuation and keep the next phrase relaxed.',
      'Everyday-pace focus: your useful everyday hand is the one you can keep comfortable.'
    ],
    hindi: [
      'Hindi focus: keep your wrist relaxed and pause before each headline (shirorekha).',
      'Hindi focus: choose familiar Devanagari letters with similar curves or stems; Latin lowercase shapes are not a requirement.',
      'Hindi focus: practise familiar Hindi characters or numerals and leave room for clear matras.',
      'Hindi focus: aim for a comfortable rhythm between characters and a clear headline, rather than joining every letter.',
      'Hindi focus: leave steady gaps between words so the matras remain easy to read.',
      'Hindi focus: copy one short Hindi sentence slowly, noticing the headline and vowel marks.',
      'Hindi focus: write a real note in Hindi or English—whichever feels most personal.'
    ]
  };

  const promptSets = {
    general: [
      'Write one familiar sentence slowly. Let your hand settle before you worry about how it looks.',
      'Try a line of round letters, then notice which movement felt most comfortable.',
      'Copy a few words you enjoy. Give each one a little room to breathe.',
      'Write one sentence at an easy pace. A pause at the end is part of the practice.',
      'Make a small note to yourself. One honest line is plenty for today.',
      'Choose three letters and write them a few times without pressing hard.',
      'Write a line from a book or song you like. Keep it comfortable and yours.'
    ],
    hindi: [
      'Write one familiar Hindi word or sentence slowly. Let each character have room.',
      'Practise a few familiar Devanagari characters and notice how your hand moves.',
      'Copy one short Hindi phrase, leaving a little space between the words.',
      'Write a line in Hindi at an easy pace. Clear matras matter more than speed.',
      'Make a small note to yourself in Hindi. One line is a lovely start.',
      'Choose a few Hindi characters you enjoy writing and repeat them gently.',
      'Write a short Hindi sentence and let your hand settle into its rhythm.'
    ]
  };

  const defaultState = {
    setupComplete: false,
    goal: '',
    minutes: 10,
    completedStops: [],
    checks: {},
    lastPracticeDate: '',
    streak: 0,
    practiceDates: [],
    latestPhotoKey: '',
    latestPhotoDate: ''
  };

  let state = { ...defaultState };
  let localStorageWorks = true;
  let mediaMode = 'checking';
  let selectedStop = 1;
  let strokeAnimationFrame = 0;
  let selectedImageLoad = 0;
  let sessionLatestPhotoKey = '';
  let sessionLatestPhotoDate = '';
  const sessionPhotos = new Map();
  const objectUrls = new Map();

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const dateBefore = (date, days) => {
    const [year, month, day] = date.split('-').map(Number);
    const result = new Date(year, month - 1, day);
    result.setDate(result.getDate() - days);
    return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, '0')}-${String(result.getDate()).padStart(2, '0')}`;
  };

  function readState() {
    try {
      const saved = localStorage.getItem(stateKey);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return;
      state = {
        ...defaultState,
        ...parsed,
        completedStops: Array.isArray(parsed.completedStops) ? parsed.completedStops.filter(id => lessons.some(lesson => lesson.id === Number(id))).map(Number) : [],
        checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {},
        practiceDates: Array.isArray(parsed.practiceDates) ? parsed.practiceDates.filter(value => typeof value === 'string') : []
      };
      state.setupComplete = Boolean(state.setupComplete && ['neater', 'cursive', 'faster', 'hindi'].includes(state.goal));
      state.minutes = [5, 10, 20].includes(Number(state.minutes)) ? Number(state.minutes) : 10;
      state.streak = Number.isFinite(Number(state.streak)) ? Math.max(0, Number(state.streak)) : 0;
    } catch (error) {
      // A blocked or damaged local store should not prevent the lessons from working.
      localStorageWorks = false;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(stateKey, JSON.stringify(state));
      localStorageWorks = true;
    } catch (error) {
      localStorageWorks = false;
    }
    renderStorageNote();
  }

  function renderStorageNote() {
    const note = $('#storage-note');
    if (!note) return;
    if (!localStorageWorks) {
      note.textContent = 'Browser storage is unavailable, so progress will last only until this page closes.';
    } else if (mediaMode === 'checking') {
      note.textContent = 'Your progress saves in this browser. Checking whether private photo storage is available…';
    } else if (mediaMode === 'ready') {
      note.textContent = 'Your progress and compressed practice photos stay in this browser. Nothing is uploaded.';
    } else {
      note.textContent = 'Your progress saves in this browser. Photo backup is unavailable, so selected images are only kept for this visit.';
    }
  }

  readState();

  // The shared backup file is optional while the rest of the page is being built.
  const mediaReady = (async () => {
    const store = window.InkbackMedia;
    if (!store || typeof store.list !== 'function' || typeof store.save !== 'function' || typeof store.load !== 'function' || typeof store.remove !== 'function') {
      mediaMode = 'unavailable';
      renderStorageNote();
      return false;
    }
    try {
      await store.list();
      mediaMode = 'ready';
      renderStorageNote();
      return true;
    } catch (error) {
      mediaMode = 'unavailable';
      renderStorageNote();
      return false;
    }
  })();

  function photoKey(kind, stopId) {
    return kind === 'day1'
      ? `${mediaPrefix}:photo:day1`
      : `${mediaPrefix}:photo:lesson:${stopId}`;
  }

  function photoLabel(key) {
    if (!key) return '';
    if (key.endsWith(':day1')) return 'Day 1 page';
    const match = key.match(/:lesson:(\d+)$/);
    const lesson = match ? lessons.find(item => item.id === Number(match[1])) : null;
    return lesson ? `Stop ${String(lesson.id).padStart(2, '0')} page` : 'Practice page';
  }

  async function loadPhoto(key) {
    if (!key) return null;
    if (sessionPhotos.has(key)) return sessionPhotos.get(key);
    if (!await mediaReady) return null;
    try {
      const blob = await window.InkbackMedia.load(key);
      return blob instanceof Blob ? blob : null;
    } catch (error) {
      return null;
    }
  }

  function showPhoto(imageId, blob, alt) {
    const image = document.getElementById(imageId);
    if (!image) return;
    const frame = image.closest('.image-frame');
    const oldUrl = objectUrls.get(imageId);
    if (oldUrl) URL.revokeObjectURL(oldUrl);
    objectUrls.delete(imageId);
    image.removeAttribute('src');
    image.hidden = true;
    if (!blob || !frame) {
      frame?.classList.remove('has-image');
      return;
    }
    const url = URL.createObjectURL(blob);
    objectUrls.set(imageId, url);
    image.src = url;
    image.alt = alt;
    image.hidden = false;
    frame.classList.add('has-image');
  }

  async function refreshDayOnePhoto() {
    const blob = await loadPhoto(photoKey('day1'));
    showPhoto('day1-preview', blob, 'Your saved Day 1 handwriting page');
    showPhoto('comparison-day1', blob, 'Your Day 1 handwriting page');
    $('#remove-day1-photo').hidden = !blob;
    if (blob && $('#day1-upload-status').textContent.startsWith('No photo')) {
      $('#day1-upload-status').textContent = 'Your Day 1 photo is saved on this device.';
    }
  }

  async function refreshComparison() {
    const first = await loadPhoto(photoKey('day1'));
    const latestKey = sessionLatestPhotoKey || state.latestPhotoKey || '';
    const latest = latestKey ? await loadPhoto(latestKey) : null;
    showPhoto('comparison-day1', first, 'Your Day 1 handwriting page');
    showPhoto('comparison-today', latest, latest ? `Your latest handwriting practice page, ${photoLabel(latestKey)}` : 'Your latest handwriting practice page');
    const latestDate = sessionLatestPhotoDate || state.latestPhotoDate;
    $('#comparison-today-label').textContent = latestDate === todayKey() ? 'TODAY' : 'LATEST';
  }

  function currentStreak() {
    const today = todayKey();
    if (state.lastPracticeDate === today || state.lastPracticeDate === dateBefore(today, 1)) return state.streak;
    return 0;
  }

  function renderDailyPrompt() {
    const today = todayKey();
    const [year, month, day] = today.split('-').map(Number);
    const dateIndex = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
    const prompts = state.goal === 'hindi' ? promptSets.hindi : promptSets.general;
    $('#today-date').textContent = new Date(year, month - 1, day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#daily-prompt').textContent = prompts[dateIndex % prompts.length];
    const last = state.lastPracticeDate;
    if (last === today) {
      $('#daily-nudge').textContent = 'You showed up today. That is enough; let the rest of your day be yours.';
    } else if (last === dateBefore(today, 1)) {
      $('#daily-nudge').textContent = 'Your streak is still warm, but there’s no pressure. A few minutes is plenty.';
    } else if (last) {
      $('#daily-nudge').textContent = 'A pause never erases your progress. Begin again today if you’d like.';
    } else {
      $('#daily-nudge').textContent = 'There’s no catch-up to do. Your journey will be here when you return.';
    }
    $('#streak-count').textContent = String(currentStreak());
    $('#streak-note').textContent = currentStreak() > 0
      ? (last === today ? 'You made time for yourself today.' : 'A small practice keeps it going.')
      : (last ? 'A pause never clears your progress.' : 'Begin whenever you’re ready.');
  }

  function renderProfile() {
    const setup = $('#welcome-setup');
    setup.hidden = state.setupComplete;
    $('#goal-summary').textContent = state.setupComplete
      ? `${state.minutes} minutes a day · ${state.goal} handwriting`
      : 'Choose a focus whenever you’re ready.';
    $('#sample-sentence').textContent = state.goal === 'hindi'
      ? 'आज मैं धीरे और साफ़ लिखूँगा।'
      : 'A small step still moves me forward.';
    if (state.goal) {
      const selectedGoal = $(`input[name="goal"][value="${state.goal}"]`);
      if (selectedGoal) selectedGoal.checked = true;
    }
    const selectedMinutes = $(`input[name="minutes"][value="${state.minutes}"]`);
    if (selectedMinutes) selectedMinutes.checked = true;
  }

  function renderProgress() {
    const count = state.completedStops.length;
    $('#progress-count').textContent = String(count);
    $('#progress-bar').setAttribute('aria-valuenow', String(count));
    $('#progress-fill').style.width = `${(count / lessons.length) * 100}%`;
    $$('.journey-stop').forEach(button => {
      const completed = state.completedStops.includes(Number(button.dataset.stopId));
      button.classList.toggle('is-complete', completed);
      button.setAttribute('aria-label', `${button.getAttribute('aria-label').replace(/, completed$/, '')}${completed ? ', completed' : ''}`);
    });
    renderDailyPrompt();
  }

  function animateStroke() {
    const path = $('#stroke-demo-path');
    if (!path) return;
    if (strokeAnimationFrame) cancelAnimationFrame(strokeAnimationFrame);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let length = 0;
    try { length = path.getTotalLength(); } catch (error) { length = 0; }
    if (!length || reducedMotion) {
      path.style.strokeDasharray = '';
      path.style.strokeDashoffset = '0';
      path.style.animation = 'none';
      return;
    }
    path.style.animation = 'none';
    path.style.strokeDasharray = `${length} ${length}`;
    path.style.strokeDashoffset = String(length);
    strokeAnimationFrame = requestAnimationFrame(() => {
      path.style.animation = 'journey-stroke-draw 1.8s ease-out forwards';
    });
  }

  function renderLesson() {
    const lesson = lessons.find(item => item.id === selectedStop) || lessons[0];
    $('#lesson-title').textContent = lesson.title;
    $('#lesson-overview').textContent = lesson.overview;
    $('#lesson-step').textContent = `STOP ${String(lesson.id).padStart(2, '0')} / 07`;
    $('#stroke-instruction').textContent = lesson.instruction;
    $('#stroke-demo-path').setAttribute('d', lesson.path);
    $('#stroke-demo').setAttribute('aria-label', `A single animated stroke for ${lesson.title}`);
    $('#mistakes-list').replaceChildren(...lesson.mistakes.map(mistake => {
      const item = document.createElement('li');
      item.textContent = mistake;
      return item;
    }));
    $('#goal-tip').textContent = state.goal && goalTips[state.goal] ? goalTips[state.goal][lesson.id - 1] : '';

    const checks = state.checks[String(lesson.id)] || {};
    $$('[data-check]').forEach(input => { input.checked = Boolean(checks[input.dataset.check]); });
    $$('.journey-stop').forEach(button => {
      const selected = Number(button.dataset.stopId) === lesson.id;
      button.setAttribute('aria-pressed', String(selected));
    });

    const key = photoKey('lesson', lesson.id);
    const inputId = `lesson-photo-input-${lesson.id}`;
    $('#lesson-photo-card').innerHTML = `
      <h3>Save a page from this stop</h3>
      <p>Choose a photo of your practice to compare with your first page later.</p>
      <label class="button button-outline upload-button" for="${inputId}">Choose a practice image</label>
      <input class="visually-hidden" id="${inputId}" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif" data-upload-kind="lesson" data-stop-id="${lesson.id}" aria-describedby="lesson-photo-status media-note">
      <p class="upload-status" id="lesson-photo-status" role="status" aria-live="polite">No photo saved for this stop.</p>
    `;
    selectedImageLoad += 1;
    const requestId = selectedImageLoad;
    loadPhoto(key).then(blob => {
      if (requestId !== selectedImageLoad) return;
      $('#lesson-photo-status').textContent = blob
        ? (mediaMode === 'ready' ? 'A compressed photo is saved on this device.' : 'A compressed photo is available for this visit.')
        : 'No photo saved for this stop.';
      if (blob) addLessonRemoveButton();
    });
    $('#print-stop').textContent = `STOP ${String(lesson.id).padStart(2, '0')} / 07`;
    $('#print-title').textContent = lesson.title;
    $('#print-overview').textContent = lesson.overview;
    $('#print-focus-text').textContent = lesson.focus;
    animateStroke();
  }

  function setupSelectionForm() {
    const form = $('#setup-form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const goal = data.get('goal');
      const minutes = Number(data.get('minutes'));
      if (!['neater', 'cursive', 'faster', 'hindi'].includes(goal) || ![5, 10, 20].includes(minutes)) return;
      state.setupComplete = true;
      state.goal = goal;
      state.minutes = minutes;
      saveState();
      renderProfile();
      renderLesson();
      renderDailyPrompt();
    });
    $('#edit-goal').addEventListener('click', () => {
      $('#welcome-setup').hidden = false;
      $('#setup-title').focus({ preventScroll: true });
      $('#welcome-setup').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleStopSelection(event) {
    const button = event.target.closest('.journey-stop');
    if (!button) return;
    selectedStop = Number(button.dataset.stopId);
    renderLesson();
    $('#lesson').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelfCheck(event) {
    const input = event.target.closest('[data-check]');
    if (!input) return;
    const id = String(selectedStop);
    state.checks[id] = state.checks[id] || {};
    state.checks[id][input.dataset.check] = input.checked;
    saveState();
  }

  function markPractice() {
    const today = todayKey();
    const yesterday = dateBefore(today, 1);
    const alreadyPractised = state.lastPracticeDate === today;
    const alreadyCompleted = state.completedStops.includes(selectedStop);
    if (state.lastPracticeDate !== today) {
      state.streak = state.lastPracticeDate === yesterday ? Math.max(1, state.streak) + 1 : 1;
      state.lastPracticeDate = today;
      state.practiceDates = [...new Set([...state.practiceDates, today])].slice(-120);
    }
    if (!alreadyCompleted) state.completedStops = [...state.completedStops, selectedStop];
    saveState();
    renderProgress();
    const lesson = lessons[selectedStop - 1];
    $('#practice-feedback').textContent = alreadyPractised
      ? (alreadyCompleted ? 'You’re all set for today. Come back whenever you like.' : `${lesson.title} is now in your progress. You’ve already counted today’s practice.`)
      : `Lovely work. ${lesson.title} is saved in your progress.`;
  }

  function loadImageElement(file) {
    const image = new Image();
    const url = URL.createObjectURL(file);
    return new Promise((resolve, reject) => {
      image.onload = () => resolve({ image, url });
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('This image could not be opened by your browser.'));
      };
      image.src = url;
    });
  }

  // Downsize photos on this device before handing a small JPEG to the optional backup store.
  async function compressImage(file) {
    let source;
    let closeSource = () => {};
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(file, { imageOrientation: 'from-image' });
        closeSource = () => source.close?.();
      } catch (error) {
        source = null;
      }
    }
    if (!source) {
      const decoded = await loadImageElement(file);
      source = decoded.image;
      closeSource = () => URL.revokeObjectURL(decoded.url);
    }

    try {
      const longestSide = 1400;
      const ratio = Math.min(1, longestSide / Math.max(source.width, source.height));
      const width = Math.max(1, Math.round(source.width * ratio));
      const height = Math.max(1, Math.round(source.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not prepare this image. Please try another photo.');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, width, height);
      context.drawImage(source, 0, 0, width, height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.78));
      if (!blob) throw new Error('Your browser could not compress this image. Please try another photo.');
      return blob;
    } finally {
      closeSource();
    }
  }

  function prettySize(bytes) {
    return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  async function handleUpload(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const kind = input.dataset.uploadKind;
    const stopId = Number(input.dataset.stopId || 0);
    const status = kind === 'day1' ? $('#day1-upload-status') : $('#lesson-photo-status');
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      status.textContent = 'Please choose a JPG, PNG, WebP, GIF, BMP, or AVIF image.';
      input.value = '';
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      status.textContent = 'That image is larger than 25 MB. Please choose a smaller photo.';
      input.value = '';
      return;
    }
    status.textContent = 'Preparing a smaller copy in your browser…';
    input.value = '';
    try {
      const blob = await compressImage(file);
      const key = photoKey(kind, stopId);
      sessionPhotos.set(key, blob);
      sessionLatestPhotoKey = key;
      sessionLatestPhotoDate = todayKey();
      const storeAvailable = await mediaReady;
      let saved = false;
      if (storeAvailable) {
        try {
          await window.InkbackMedia.save(key, blob);
          saved = true;
          state.latestPhotoKey = key;
          state.latestPhotoDate = todayKey();
          saveState();
        } catch (error) {
          mediaMode = 'unavailable';
          renderStorageNote();
        }
      }
      if (kind === 'day1') {
        showPhoto('day1-preview', blob, 'Your Day 1 handwriting page');
        $('#remove-day1-photo').hidden = false;
        status.textContent = saved
          ? `Saved on this device · ${prettySize(blob.size)} (from ${file.name}).`
          : `Compressed to ${prettySize(blob.size)} for this visit. Photo storage is unavailable.`;
      } else {
        status.textContent = saved
          ? `Saved on this device · ${prettySize(blob.size)} (from ${file.name}).`
          : `Compressed to ${prettySize(blob.size)} for this visit. Photo storage is unavailable.`;
      }
      await refreshComparison();
      if (kind === 'lesson' && key === photoKey('lesson', selectedStop)) addLessonRemoveButton();
      const currentLessonKey = photoKey('lesson', selectedStop);
      if (kind === 'lesson' && key === currentLessonKey) {
        const lessonStatus = $('#lesson-photo-status');
        if (lessonStatus) lessonStatus.textContent = status.textContent;
      }
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'This photo could not be prepared. Please try another image.';
    }
  }

  async function removePhoto(kind, stopId) {
    const key = photoKey(kind, stopId);
    try {
      if (await mediaReady) await window.InkbackMedia.remove(key);
      sessionPhotos.delete(key);
      if (sessionLatestPhotoKey === key) {
        sessionLatestPhotoKey = '';
        sessionLatestPhotoDate = '';
      }
      if (state.latestPhotoKey === key) {
        state.latestPhotoKey = '';
        state.latestPhotoDate = '';
        saveState();
      }
      if (kind === 'day1') {
        showPhoto('day1-preview', null, 'Your saved Day 1 handwriting page');
        $('#remove-day1-photo').hidden = true;
        $('#day1-upload-status').textContent = 'Day 1 photo removed.';
      } else {
        $('#lesson-photo-status').textContent = 'Photo removed.';
      }
      await refreshComparison();
    } catch (error) {
      const status = kind === 'day1' ? $('#day1-upload-status') : $('#lesson-photo-status');
      status.textContent = 'The photo could not be removed just now. Please try again.';
    }
  }

  function bindInteractions() {
    setupSelectionForm();
    $('.map-board').addEventListener('click', handleStopSelection);
    document.addEventListener('change', event => {
      if (event.target.matches('[data-check]')) handleSelfCheck(event);
      if (event.target.matches('input[type="file"][data-upload-kind]')) handleUpload(event.target);
    });
    $('#practice-done').addEventListener('click', markPractice);
    $('#replay-stroke').addEventListener('click', animateStroke);
    $('#print-sheet-button').addEventListener('click', () => window.print());
    $('#remove-day1-photo').addEventListener('click', () => removePhoto('day1'));
    document.addEventListener('click', event => {
      const removeButton = event.target.closest('[data-remove-lesson-photo]');
      if (removeButton) removePhoto('lesson', Number(removeButton.dataset.removeLessonPhoto));
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) renderDailyPrompt();
    });
  }

  function addLessonRemoveButton() {
    // This helper is kept separate so a lesson photo can be removed without exposing a global store control.
    const card = $('#lesson-photo-card');
    if (!card || card.querySelector('[data-remove-lesson-photo]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-button remove-photo';
    button.dataset.removeLessonPhoto = String(selectedStop);
    button.textContent = 'Remove this stop’s photo';
    card.append(button);
  }


  function start() {
    bindInteractions();
    renderProfile();
    renderProgress();
    renderLesson();
    renderStorageNote();
    mediaReady.then(async () => {
      await refreshDayOnePhoto();
      await refreshComparison();
      const lesson = lessons.find(item => item.id === selectedStop) || lessons[0];
      const blob = await loadPhoto(photoKey('lesson', lesson.id));
      if (blob) addLessonRemoveButton();
    });
  }

  start();
})();
