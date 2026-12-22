// This page keeps its progress in this browser. It does not send practice data to a server.
(() => {
  const plan = window.InkbackPlan;
  const stateKey = 'inkback.journey.v1';
  const mediaPrefix = 'inkback:journey:v1';
  const todayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  // Thirty short sessions revisit seven core skills, building from comfortable movement to everyday writing.
  const themes = [
    {
      id: 1,
      name: 'Grip, posture + basic strokes',
      overview: 'Start with comfort: a relaxed grip, a steady writing position, and gentle movements. There is no need to press hard or make a perfect line.',
      path: 'M24 83 C62 82 88 80 126 79 S184 78 216 76',
      mistakes: ['Squeezing the pen until your fingers tire.', 'Leaning close or twisting your wrist to reach the line.', 'Rushing the first few strokes.'],
      sessions: [
        { title: 'Settle into your writing space', instruction: 'Let your shoulders drop and make one easy line from left to right.', focus: 'Set up comfortably, then write three slow lines. Notice how your hand feels rather than judging the result.' },
        { title: 'Find a lighter grip', instruction: 'Hold the pen softly enough that your fingers can still move.', focus: 'Write a short row of loops or lines. Pause once to loosen your fingers and continue with less pressure.' },
        { title: 'Follow a steady baseline', instruction: 'Let your forearm guide a line that travels at an easy pace.', focus: 'Write one short sentence on lined paper. Notice whether your words stay near the line without forcing them.' },
        { title: 'Make a calm stroke pattern', instruction: 'Repeat one simple stroke at the same relaxed speed.', focus: 'Make a row of gentle curves, then a row of straight strokes. Keep the movement comfortable and unhurried.' }
      ]
    },
    {
      id: 2,
      name: 'Lowercase grouped shapes',
      overview: 'Build lowercase letters from familiar families: round shapes, arches, tall stems, and letters that drop below the line. Work on one movement at a time.',
      path: 'M111 83 C74 83 56 69 58 48 C60 27 91 23 109 38 C126 52 119 73 109 82 C98 93 79 83 83 67 C87 52 107 47 125 54 C145 62 158 71 174 74 C190 78 204 77 217 75',
      mistakes: ['Making round letters too narrow or too large beside their neighbours.', 'Lifting the pen when a relaxed continuous movement feels comfortable.', 'Pressing harder at the top of each curve.'],
      sessions: [
        { title: 'Round letters, one easy oval', instruction: 'Trace a loose oval, then let it close without a sharp corner.', focus: 'Practise a small row of o, a, and e. Aim for a similar, comfortable height rather than identical shapes.' },
        { title: 'Arches with a soft rhythm', instruction: 'Move up and over each arch without tightening your fingers.', focus: 'Write a few rows of n, m, and h. Keep the arches relaxed and leave each letter enough room.' },
        { title: 'Tall stems that feel even', instruction: 'Start near the top and bring each stem down with light pressure.', focus: 'Practise l, t, and k beside short letters. Notice the height difference without making the tall letters tower.' },
        { title: 'Letters that dip below the line', instruction: 'Let the descender travel down and return without a sharp tug.', focus: 'Write g, y, and j on a line. Give each tail space so it does not run into the next line.' },
        { title: 'Mix the lowercase families', instruction: 'Move from one familiar shape to the next at a steady pace.', focus: 'Write a short row using round, arched, tall, and descending letters. Choose one shape to make a little clearer.' }
      ]
    },
    {
      id: 3,
      name: 'Capitals + numbers',
      overview: 'Practise clear capitals and numerals that sit comfortably beside lowercase writing. Keep them distinct and readable without making them dominate the line.',
      path: 'M37 90 L83 28 L121 88 M57 63 L105 63 C128 63 141 51 137 39 C132 24 105 26 99 42 C90 67 119 82 149 77 C173 72 188 61 207 42',
      mistakes: ['Making every capital much taller than it needs to be.', 'Crowding numbers or punctuation into the next word.', 'Changing the slant halfway through a line.'],
      sessions: [
        { title: 'Capitals with a clear size', instruction: 'Begin each capital deliberately, then return to your usual lowercase height.', focus: 'Write your name three times. Keep the first capital clear and let the rest of the word feel natural.' },
        { title: 'Start names with confidence', instruction: 'Give the first letter a clear beginning without adding extra decoration.', focus: 'Write a few familiar names or places. Compare the capital with the lowercase letters beside it.' },
        { title: 'Numbers with breathing room', instruction: 'Give each numeral its own space and keep the movement unhurried.', focus: 'Write a short date or a few numbers twice. Check that 1, 4, and 7 (or your own tricky numerals) stay easy to tell apart.' },
        { title: 'Capitals and numbers in a line', instruction: 'Pause briefly before a capital or number, then return to your normal rhythm.', focus: 'Write a simple sentence that includes a name and a number. Keep both clear and comfortably sized.' }
      ]
    },
    {
      id: 4,
      name: 'Joins',
      overview: 'Explore smooth links between letters without forcing every pair together. A natural pen lift is useful whenever a join feels awkward or unclear.',
      path: 'M22 77 C34 77 35 44 49 44 C63 44 52 80 66 80 C80 80 79 40 94 40 C109 40 99 76 113 76 C127 76 129 48 143 48 C157 48 150 78 164 78 C179 78 181 55 198 55 C207 55 211 62 218 66',
      mistakes: ['Forcing every pair of letters into a join.', 'Pulling the next letter so close that it loses its shape.', 'Speeding up before the movement feels familiar.'],
      sessions: [
        { title: 'Connect two familiar letters', instruction: 'Let one letter flow into the next only when the movement feels easy.', focus: 'Choose two familiar pairs such as in, an, or th. Repeat each slowly and keep both letter shapes readable.' },
        { title: 'Join a curve to a stem', instruction: 'Carry the exit of a round shape gently toward the next stem.', focus: 'Practise pairs such as ar, on, or um. Notice where your pen naturally wants to lift.' },
        { title: 'Choose when to lift the pen', instruction: 'Pause and lift whenever a continuous join would feel cramped.', focus: 'Write a few short words twice: once with your natural lifts and once with a comfortable join. Keep the clearer version.' },
        { title: 'Find a connected rhythm', instruction: 'Let the rhythm stay even; do not let joining turn into rushing.', focus: 'Write one short line using only the joins that feel familiar. Keep the letter shapes open and distinct.' }
      ]
    },
    {
      id: 5,
      name: 'Words + spacing',
      overview: 'Comfortable spaces make writing easier to read. Notice the smaller gaps between letters and the slightly larger pause between separate words.',
      path: 'M22 68 C43 68 48 52 61 52 C75 52 67 77 82 77 C96 77 102 54 116 54 C125 54 128 62 134 67 C148 67 153 49 167 49 C181 49 173 77 190 77 C202 77 207 69 218 67',
      mistakes: ['Leaving no breathing room between separate words.', 'Making spaces so wide that a word looks split.', 'Changing letter size to fill the end of a line.'],
      sessions: [
        { title: 'Notice the gaps inside words', instruction: 'Give each letter room to be recognised without breaking the word apart.', focus: 'Write three short words and look at the gaps between their letters. Choose one word to rewrite with more even spacing.' },
        { title: 'Give each word room', instruction: 'Pause gently between words, using a similar gap each time.', focus: 'Copy a short phrase twice. Look for a clear word-space that is wider than the gaps between letters.' },
        { title: 'Keep spacing steady in a phrase', instruction: 'Let your hand keep a comfortable pace from one word to the next.', focus: 'Write a phrase with both short and long words. Notice whether the spaces stay comfortable across the whole line.' },
        { title: 'Finish a line without crowding', instruction: 'Keep your usual letter size even when the line is nearly full.', focus: 'Write one sentence across a line. Leave a calm margin at the end instead of squeezing in the last word.' }
      ]
    },
    {
      id: 6,
      name: 'Sentences + paragraphs',
      overview: 'Bring your letters together in longer writing. A steady baseline, useful pauses, and room between lines can make a whole thought feel calm.',
      path: 'M20 74 C35 73 39 45 52 45 C65 45 57 74 70 74 C83 74 89 51 103 51 C117 51 111 75 126 75 C140 75 145 54 159 54 C173 54 169 75 183 75 C198 75 204 62 218 60',
      mistakes: ['Letting the last words get smaller as the line fills up.', 'Drifting above or below the writing line.', 'Forgetting that a short pause can make a long sentence easier.'],
      sessions: [
        { title: 'Copy one steady sentence', instruction: 'Carry a relaxed rhythm from the first word to the final punctuation.', focus: 'Copy one short sentence. Keep your letter size and baseline comfortable from beginning to end.' },
        { title: 'Pause at punctuation', instruction: 'Let a small pause at punctuation help you reset, not rush ahead.', focus: 'Write two short sentences. Make the full stop or comma clear and notice how a pause changes your rhythm.' },
        { title: 'Keep a second line aligned', instruction: 'Return to the next line with the same relaxed size and pace.', focus: 'Copy a sentence that takes two lines. Keep the second line easy to follow rather than squeezing it in.' },
        { title: 'Give a paragraph a beginning', instruction: 'Leave a little space before the first word of a new paragraph.', focus: 'Write two related sentences on separate lines. Add a small indent before the second thought.' },
        { title: 'Reread and rewrite one line', instruction: 'Read your line once, then choose one small change to try.', focus: 'Copy a short paragraph, reread it for comfort and clarity, then rewrite one line with your chosen adjustment.' }
      ]
    },
    {
      id: 7,
      name: 'A real letter',
      overview: 'Bring the skills together in writing that belongs to you. A note, message, list, or letter can be useful and personal without looking like a handwriting sample.',
      path: 'M23 79 C38 79 44 52 58 52 C74 52 63 82 80 82 C96 82 101 37 119 37 C139 37 120 85 143 85 C163 85 157 56 175 56 C192 56 188 78 218 72',
      mistakes: ['Trying to make the whole note look like a handwriting sample.', 'Overworking a flourish until it feels uncomfortable.', 'Judging today’s page against someone else’s style.'],
      sessions: [
        { title: 'Write a note to someone', instruction: 'Let one word have a little character, then return to your everyday hand.', focus: 'Write a few genuine lines to someone you care about. Aim for comfortable, readable writing—not a perfect page.' },
        { title: 'Make a small thank-you', instruction: 'Keep the pace easy enough that each sentence sounds like you.', focus: 'Write a short thank-you note. Notice one skill from the journey that helped your hand feel more settled.' },
        { title: 'Use your hand in daily life', instruction: 'Write naturally, lifting the pen or joining letters as you prefer.', focus: 'Make a real list, reminder, or message you can use today. Let usefulness matter more than appearance.' },
        { title: 'Keep a page for your future self', instruction: 'Finish with a relaxed line and a kind thought about your progress.', focus: 'Write the same sentence you saved on Day 1, or a short note to your future self. Notice what feels different, with no score or judgment.' }
      ]
    }
  ];

  let nextDayId = 1;
  const lessons = themes.flatMap(theme => theme.sessions.map(session => ({
    id: nextDayId++,
    themeId: theme.id,
    themeName: theme.name,
    title: session.title,
    overview: theme.overview,
    instruction: session.instruction,
    focus: session.focus,
    path: theme.path,
    mistakes: theme.mistakes
  })));
  const totalDays = lessons.length;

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

  };

  const defaultState = {
    setupComplete: false,
    goal: '',
    minutes: 10,
    completedDays: [],
    completedStops: [],
    checks: {},
    notes: {},
    lastPracticeDate: '',
    streak: 0,
    practiceDates: [],
    latestPhotoKey: '',
    latestPhotoDate: ''
  };

  let state = { ...defaultState };
  let localStorageWorks = true;
  let mediaMode = 'checking';
  let selectedDay = 1;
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

  function isDateKey(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  }

  function readState() {
    try {
      const saved = localStorage.getItem(stateKey);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return;

      const completedByDay = new Map();
      if (Array.isArray(parsed.completedDays)) {
        parsed.completedDays.forEach(entry => {
          const day = Number(typeof entry === 'object' && entry ? entry.day : entry);
          if (!Number.isInteger(day) || day < 1 || day > totalDays) return;
          const date = typeof entry === 'object' && entry && isDateKey(entry.date) ? entry.date : '';
          completedByDay.set(day, { day, date });
        });
      } else if (Array.isArray(parsed.completedStops)) {
        // Carry the old seven-stop progress forward as one completed intro session per skill.
        parsed.completedStops.forEach(stopId => {
          const theme = themes.find(item => item.id === Number(stopId));
          const firstSession = theme && lessons.find(lesson => lesson.themeId === theme.id);
          if (firstSession) completedByDay.set(firstSession.id, { day: firstSession.id, date: '' });
        });
      }

      const practiceDates = Array.isArray(parsed.practiceDates)
        ? parsed.practiceDates.filter(isDateKey)
        : [];
      if (isDateKey(parsed.lastPracticeDate)) practiceDates.push(parsed.lastPracticeDate);
      const notes = {};
      if (parsed.notes && typeof parsed.notes === 'object' && !Array.isArray(parsed.notes)) {
        Object.entries(parsed.notes).forEach(([key, note]) => {
          const day = Number(key);
          if (Number.isInteger(day) && day >= 1 && day <= totalDays && typeof note === 'string') notes[String(day)] = note.slice(0, 500);
        });
      }
      state = {
        ...defaultState,
        ...parsed,
        completedDays: [...completedByDay.values()].sort((a, b) => a.day - b.day),
        completedStops: Array.isArray(parsed.completedStops) ? parsed.completedStops.filter(id => themes.some(theme => theme.id === Number(id))).map(Number) : [],
        checks: parsed.checks && typeof parsed.checks === 'object' && !Array.isArray(parsed.checks) ? parsed.checks : {},
        notes,
        practiceDates: [...new Set(practiceDates)].sort()
      };
      state.setupComplete = Boolean(state.setupComplete && ['neater', 'cursive', 'faster'].includes(state.goal));
      state.minutes = [5, 10, 20].includes(Number(state.minutes)) ? Number(state.minutes) : 10;
      state.lastPracticeDate = isDateKey(state.lastPracticeDate) ? state.lastPracticeDate : '';
      state.streak = Number.isFinite(Number(state.streak)) ? Math.max(0, Number(state.streak)) : 0;
    } catch (error) {
      // A blocked or damaged local store should not prevent the lessons from working.
      localStorageWorks = false;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(stateKey, JSON.stringify(state));
      document.dispatchEvent(new Event('journey:progress'));
      localStorageWorks = true;
    } catch (error) {
      localStorageWorks = false;
    }
    renderStorageNote();
  }

  function renderStorageNote() {
    const note = $('#storage-note');
    if (!note) return;
    note.textContent = !localStorageWorks ? 'Progress is available only for this visit.'
      : mediaMode === 'unavailable' ? 'Photo storage is unavailable for this visit.' : '';
  }

  readState();
  if (!Object.hasOwn(plan.hands, state.hand)) state.hand = state.goal === 'cursive' ? 'cursive' : 'print';
  if (!Object.hasOwn(plan.scales, state.scale)) state.scale = 'normal';
  if (!['neater', 'faster'].includes(state.goal)) state.goal = 'neater';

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

  function photoKey(kind, dayId) {
    return kind === 'day1'
      ? `${mediaPrefix}:photo:day1`
      : `${mediaPrefix}:photo:lesson:${dayId}`;
  }

  function photoLabel(key) {
    if (!key) return '';
    if (key.endsWith(':day1')) return 'Day 1 page';
    const match = key.match(/:lesson:(\d+)$/);
    const lesson = match ? lessons.find(item => item.id === Number(match[1])) : null;
    return lesson ? `Day ${String(lesson.id).padStart(2, '0')} practice page` : 'Practice page';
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

  function currentStreak() {
    const dates = new Set(state.practiceDates);
    const today = todayKey();
    let cursor = dates.has(today) ? today : dateBefore(today, 1);
    if (!dates.has(cursor)) return 0;
    let streak = 0;
    while (dates.has(cursor)) {
      streak += 1;
      cursor = dateBefore(cursor, 1);
    }
    return streak;
  }

  function completedDay(day) {
    return state.completedDays.find(entry => entry.day === day);
  }

  function nextPracticeDay() {
    return lessons.find(lesson => !completedDay(lesson.id)) || lessons[lessons.length - 1];
  }

  function formatDate(date) {
    if (!isDateKey(date)) return '';
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function renderDailyPrompt() {
    const today = todayKey();
    const [year, month, day] = today.split('-').map(Number);
    const next = nextPracticeDay();
    const isComplete = state.completedDays.length >= totalDays;
    const practicedToday = state.practiceDates.includes(today);
    const streak = currentStreak();
    $('#today-date').textContent = new Date(year, month - 1, day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#daily-title').textContent = isComplete ? 'Thirty days, well practised.' : `Up next · Day ${String(next.id).padStart(2, '0')}`;
    $('#daily-prompt').textContent = isComplete
      ? 'You’ve completed all 30 sessions. Revisit a favourite practice or keep writing in the way that feels like you.'
      : next.focus;
    if (isComplete) {
      $('#daily-nudge').textContent = 'Your completed days and dates stay in your record. Take a look back whenever you like.';
    } else if (practicedToday) {
      $('#daily-nudge').textContent = 'You made time to practise today. The next session will be here when you’re ready.';
    } else if (streak > 0) {
      $('#daily-nudge').textContent = 'A few minutes is plenty. If you miss a day, your completed sessions will still be here.';
    } else if (state.practiceDates.length) {
      $('#daily-nudge').textContent = 'Welcome back. Continue with the next uncompleted session—there’s no catch-up to do.';
    } else {
      $('#daily-nudge').textContent = 'This is a 30-session path, not a calendar deadline. Missed days never erase your progress.';
    }
    $('#streak-count').textContent = String(streak);
    $('#streak-note').textContent = streak > 0
      ? (practicedToday ? 'You made time for yourself today.' : 'Your recent rhythm is still here.')
      : (state.practiceDates.length ? 'A pause never clears your progress.' : 'Begin whenever you’re ready.');
  }

  function renderProfile() {
    $('#setup-form').elements.hand.value = state.hand;
    $('#practice-scale').value = state.scale;
    $('#goal-summary').textContent = state.setupComplete
      ? `${plan.hands[state.hand][0]} · ${state.minutes} minutes a day · ${state.goal} handwriting`
      : 'Choose a focus whenever you’re ready.';
    $('#sample-sentence').style.fontFamily = plan.hands[state.hand][1];
    if (state.goal) {
      const selectedGoal = $(`input[name="goal"][value="${state.goal}"]`);
      if (selectedGoal) selectedGoal.checked = true;
    }
    const selectedMinutes = $(`input[name="minutes"][value="${state.minutes}"]`);
    if (selectedMinutes) selectedMinutes.checked = true;
    plan.lockSetup(state.setupComplete);
  }

  function renderJourneyMap() {
    const container = $('#journey-days');
    if (!container.children.length) {
      const groups = themes.map(theme => {
        const group = document.createElement('section');
        group.className = 'theme-group';
        group.dataset.themeId = String(theme.id);
        const heading = document.createElement('div');
        heading.className = 'theme-heading';
        const headingCopy = document.createElement('div');
        const title = document.createElement('h3');
        title.textContent = theme.name;
        const description = document.createElement('p');
        description.className = 'theme-overview';
        description.textContent = theme.overview;
        headingCopy.append(title, description);
        const count = document.createElement('span');
        count.className = 'theme-count';
        count.dataset.themeCount = String(theme.id);
        heading.append(headingCopy, count);
        const days = document.createElement('div');
        days.className = 'theme-days';
        lessons.filter(lesson => lesson.themeId === theme.id).forEach(lesson => {
          const button = document.createElement('button');
          button.className = 'journey-stop';
          button.type = 'button';
          button.dataset.dayId = String(lesson.id);
          button.setAttribute('aria-pressed', 'false');
          const number = document.createElement('span');
          number.className = 'day-number';
          number.textContent = `DAY ${String(lesson.id).padStart(2, '0')}`;
          const name = document.createElement('span');
          name.className = 'day-name';
          name.textContent = lesson.title;
          const focus = document.createElement('span');
          focus.className = 'day-focus';
          focus.textContent = lesson.focus;
          const status = document.createElement('span');
          status.className = 'day-status';
          button.append(number, status, name, focus);
          days.append(button);
        });
        group.append(heading, days);
        return group;
      });
      container.append(...groups);
    }

    themes.forEach(theme => {
      const themeLessons = lessons.filter(lesson => lesson.themeId === theme.id);
      const completedCount = themeLessons.filter(lesson => completedDay(lesson.id)).length;
      const count = $(`[data-theme-count="${theme.id}"]`);
      if (count) count.textContent = `${completedCount}/${themeLessons.length} days`;
    });

    $$('.journey-stop').forEach(button => {
      const day = Number(button.dataset.dayId);
      const record = completedDay(day);
      const next = nextPracticeDay().id === day;
      const lesson = lessons[day - 1];
      const status = $('.day-status', button);
      button.classList.toggle('is-complete', Boolean(record));
      button.classList.toggle('is-next', next && !record);
      button.setAttribute('aria-pressed', String(day === selectedDay));
      button.setAttribute('aria-label', `Day ${day}: ${lesson.title}${record ? `, completed${record.date ? ` on ${formatDate(record.date)}` : ''}` : next ? ', next practice' : ', not completed'}`);
      if (next && !record) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      status.textContent = record ? 'Completed' : next ? 'Next practice' : 'Not yet done';
    });
  }

  function renderPracticeRecord() {
    const records = [...state.completedDays].sort((a, b) => a.day - b.day);
    const list = $('#practice-record-list');
    list.replaceChildren();
    $('#record-summary').textContent = records.length >= totalDays
      ? 'All 30 sessions completed. Your full practice record and dates are saved here.'
      : records.length
        ? `${records.length} of ${totalDays} sessions completed. Your next practice is Day ${String(nextPracticeDay().id).padStart(2, '0')}.`
        : 'No sessions completed yet. Each finished practice stays on your record.';
    records.forEach(record => {
      const lesson = lessons[record.day - 1];
      const item = document.createElement('li');
      const detail = document.createElement('span');
      detail.className = 'record-day';
      const title = document.createElement('strong');
      title.textContent = `Day ${String(record.day).padStart(2, '0')} · ${lesson.title}`;
      const theme = document.createElement('small');
      theme.textContent = lesson.themeName;
      detail.append(title, theme);
      const note = (state.notes[String(record.day)] || '').trim();
      if (note) {
        const reflection = document.createElement('small');
        reflection.className = 'record-note';
        reflection.textContent = `Your note: ${note}`;
        detail.append(reflection);
      }
      item.append(detail);
      if (record.date) {
        const date = document.createElement('time');
        date.dateTime = record.date;
        date.textContent = formatDate(record.date);
        item.append(date);
      } else {
        const carried = document.createElement('span');
        carried.className = 'record-carried';
        carried.textContent = 'From earlier journey';
        item.append(carried);
      }
      list.append(item);
    });
  }

  function renderProgress() {
    const count = state.completedDays.length;
    const next = nextPracticeDay();
    const complete = count >= totalDays;
    $('#progress-count').textContent = String(count);
    $('#progress-bar').setAttribute('aria-valuenow', String(count));
    $('#progress-fill').style.width = `${(count / totalDays) * 100}%`;
    $('#next-day-label').textContent = complete ? 'ALL 30 DAYS COMPLETE' : `UP NEXT · DAY ${String(next.id).padStart(2, '0')}`;
    $('#next-day-title').textContent = complete ? 'Choose a favourite session to revisit' : next.title;
    $('#next-day-detail').textContent = complete ? 'Your full practice record is saved above.' : next.focus;
    $('#next-practice-button').textContent = complete ? 'Revisit Day 30' : `Start Day ${next.id} practice`;
    renderJourneyMap();
    renderPracticeRecord();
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

  function renderCopyTask(day) {
    const exercise = window.InkbackLines[day - 1];
    const language = 'en';
    const font = plan.hands[state.hand][1];
    for (const sample of [$('#copy-example'), $('#print-example')]) {
      sample.lang = language;
      sample.textContent = exercise[language];
      sample.style.fontFamily = '"' + font + '", cursive';
      sample.dataset.font = font;
    }
    const renderRows = () => {
      if (day !== selectedDay || $('#copy-example').dataset.font !== font) return;
      const layout = window.InkbackTracing.layout(font, 26);
      const prompts = layout.wrap(exercise[language]);
      $$('.print-lines > span').forEach((row, index) => {
        row.style.fontFamily = '"' + font + '", cursive';
        row.lang = language;
        layout.fill(row, prompts[index % prompts.length]);
      });
    };
    renderRows();
    document.fonts.load('26px "' + font + '"', exercise[language]).then(renderRows, renderRows);
    $('#copy-cue').textContent = exercise.cue;
    $('#print-cue').textContent = exercise.cue;
    $('#copy-status').textContent = '';
  }

  function openTracingSheet() {
    const example = $('#copy-example');
    try {
      window.InkbackDrafts.send('workbook', {
        source: 'journey',
        message: example.textContent,
        font: example.dataset.font,
        ...plan.scales[state.scale],
        goal: state.goal,
        day: selectedDay
      });
    } catch {
      $('#copy-status').textContent = 'Storage is unavailable. Copy this example into Workbooks to practise it.';
    }
  }

  function renderContinue() {
    const button = $('#continue-lesson');
    button.hidden = !completedDay(selectedDay);
    button.textContent = state.completedDays.length === totalDays
      ? 'Review all lessons ↑'
      : 'Continue to Day ' + nextPracticeDay().id + ' →';
  }

  function selectLesson(day) {
    plan.show('lesson');
    selectedDay = day;
    renderLesson();
    renderJourneyMap();
    $('#lesson-title').focus({ preventScroll: true });

  }

  function renderLesson() {
    renderCopyTask(selectedDay);
    renderContinue();
    $('#practice-feedback').textContent = '';
    const lesson = lessons.find(item => item.id === selectedDay) || lessons[0];
    document.body.classList.toggle('hide-practice-photo', lesson.id === 1);
    $('#lesson-title').textContent = lesson.title;
    $('#lesson-overview').textContent = lesson.overview;
    $('#lesson-step').textContent = `DAY ${String(lesson.id).padStart(2, '0')} / 30 · SKILL ${lesson.themeId} / 7`;
    $('#lesson-focus').textContent = lesson.focus;
    $('#stroke-instruction').textContent = lesson.instruction;
    $('#stroke-demo-path').setAttribute('d', lesson.path);
    $('#stroke-demo').setAttribute('aria-label', `A single animated stroke for ${lesson.title}`);
    $('#mistakes-list').replaceChildren(...lesson.mistakes.map(mistake => {
      const item = document.createElement('li');
      item.textContent = mistake;
      return item;
    }));
    const tip = goalTips[state.goal][lesson.themeId - 1];
    $('#goal-tip').textContent = state.hand === 'cursive'
      ? tip + ' ' + goalTips.cursive[lesson.themeId - 1] : tip;
    $('#practice-done-label').textContent = completedDay(lesson.id)
      ? `Practise Day ${lesson.id} again`
      : `Finish Day ${lesson.id}’s practice`;

    const savedNote = state.notes[String(lesson.id)] || '';
    $('#practice-note').value = savedNote;
    $('#practice-note-status').textContent = savedNote.trim()
      ? `Saved for Day ${lesson.id} in this browser.`
      : 'Your note will stay with this practice day.';
    const checks = state.checks[String(lesson.id)] || {};
    $$('[data-check]').forEach(input => { input.checked = Boolean(checks[input.dataset.check]); });
    $$('.journey-stop').forEach(button => {
      const selected = Number(button.dataset.dayId) === lesson.id;
      button.setAttribute('aria-pressed', String(selected));
    });

    const key = photoKey('lesson', lesson.id);
    const inputId = `lesson-photo-input-${lesson.id}`;
    $('#lesson-photo-card').innerHTML = `
      <h3>Day ${lesson.id} · ${lesson.title}</h3>
      <p>Keep a page from this session. Your photo stays on this device.</p>
      <label class="button button-outline upload-button" for="${inputId}">Choose a practice image</label>
      <input class="visually-hidden" id="${inputId}" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif" data-upload-kind="lesson" data-day-id="${lesson.id}" aria-describedby="lesson-photo-status media-note">
      <p class="upload-status" id="lesson-photo-status" role="status" aria-live="polite">No photo saved for this day.</p>
      <div class="image-frame practice-photo-preview"><div class="image-empty"><span aria-hidden="true">▧</span><span>No page saved yet</span></div><img id="practice-photo-preview-image" alt="Saved practice page for Day ${lesson.id}" hidden></div>
    `;
    selectedImageLoad += 1;
    const requestId = selectedImageLoad;
    loadPhoto(key).then(blob => {
      if (requestId !== selectedImageLoad) return;
      $('#lesson-photo-status').textContent = blob
        ? (mediaMode === 'ready' ? 'A compressed photo is saved on this device.' : 'A compressed photo is available for this visit.')
        : 'No photo saved for this day.';
      if (blob) {
        showPhoto('practice-photo-preview-image', blob, `Saved practice page for Day ${lesson.id}`);
        $('.practice-photo-preview .image-empty').hidden = true;
        addLessonRemoveButton();
      }
    });
    $('#print-stop').textContent = `DAY ${String(lesson.id).padStart(2, '0')} / 30`;
    $('#print-title').textContent = lesson.title;
    $('#print-overview').textContent = lesson.overview;
    $('#print-focus-text').textContent = lesson.focus;
    animateStroke();
  }

  function setupSelectionForm() {
    const form = $('#setup-form');
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (state.setupComplete) return;
      const data = new FormData(form);
      const goal = data.get('goal');
      const minutes = Number(data.get('minutes'));
      if (!['neater', 'cursive', 'faster'].includes(goal) || ![5, 10, 20].includes(minutes)) return;
      state.hand = data.get('hand');
      state.scale = data.get('scale');
      state.setupComplete = true;
      state.goal = goal;
      state.minutes = minutes;
      saveState();
      renderProfile();
      selectLesson(nextPracticeDay().id);
      renderDailyPrompt();
    });
    $('#edit-goal').addEventListener('click', () => {
      if (!window.confirm('Start a new path with a different handwriting style or goal? Your 30-day progress, notes and self-checks will reset. Saved photos will stay in Photos.')) return;
      state.completedDays = [];
      state.practiceDates = [];
      state.streak = 0;
      state.lastPracticeDate = null;
      state.notes = {};
      state.checks = {};
      state.goal = 'neater';
      state.hand = 'print';
      state.minutes = 10;
      state.scale = 'normal';
      state.setupComplete = false;
      selectedDay = 1;
      saveState();
      renderProgress();
      renderProfile();
      plan.show('welcome-setup');
      $('#setup-title').focus({ preventScroll: true });
      $('#welcome-setup').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleDaySelection(event) {
    const button = event.target.closest('.journey-stop');
    if (!button) return;
    selectLesson(Number(button.dataset.dayId));
  }

  function handleSelfCheck(event) {
    const input = event.target.closest('[data-check]');
    if (!input) return;
    const id = String(selectedDay);
    state.checks[id] = state.checks[id] || {};
    state.checks[id][input.dataset.check] = input.checked;
    saveState();
  }

  function markPractice() {
    const today = todayKey();
    const alreadyPractised = state.practiceDates.includes(today);
    const alreadyCompleted = Boolean(completedDay(selectedDay));
    const lesson = lessons[selectedDay - 1];
    if (!alreadyCompleted) {
      state.completedDays.push({ day: selectedDay, date: today });
      state.completedDays.sort((a, b) => a.day - b.day);
    }
    if (!alreadyPractised) state.practiceDates = [...new Set([...state.practiceDates, today])].sort();
    state.lastPracticeDate = today;
    state.streak = currentStreak();
    saveState();
    renderProgress();
    renderContinue();
    if (!localStorageWorks) {
      $('#practice-feedback').textContent = 'Practice recorded for this visit only. Browser storage is unavailable.';
    } else if (alreadyCompleted) {
      $('#practice-feedback').textContent = alreadyPractised
        ? `Day ${selectedDay} was already on your record. Today’s practice is noted too.`
        : `You revisited Day ${selectedDay}. Your completed-day record stays unchanged.`;
    } else {
      $('#practice-feedback').textContent = alreadyPractised
        ? `Day ${selectedDay} is now on your 30-day record. Today’s practice was already counted.`
        : `Lovely work. Day ${selectedDay} is saved in your progress.`;
    }
    $('#practice-done-label').textContent = `Practise Day ${selectedDay} again`;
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
    const dayId = Number(input.dataset.dayId || input.dataset.stopId || 0);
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
      const key = photoKey(kind, dayId);
      sessionPhotos.set(key, blob);
      if (kind === 'lesson') {
        sessionLatestPhotoKey = key;
        sessionLatestPhotoDate = todayKey();
      }
      const storeAvailable = await mediaReady;
      let saved = false;
      if (storeAvailable) {
        try {
          await window.InkbackMedia.save(key, blob);
          saved = true;
          if (kind === 'lesson') {
            state.latestPhotoKey = key;
            state.latestPhotoDate = todayKey();
            saveState();
          }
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
      if (kind === 'lesson' && key === photoKey('lesson', selectedDay)) addLessonRemoveButton();
      const currentLessonKey = photoKey('lesson', selectedDay);
      if (kind === 'lesson' && key === currentLessonKey) {
        showPhoto('practice-photo-preview-image', blob, `Saved practice page for Day ${selectedDay}`);
        $('.practice-photo-preview .image-empty').hidden = true;
        const lessonStatus = $('#lesson-photo-status');
        if (lessonStatus) lessonStatus.textContent = status.textContent;
      }
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'This photo could not be prepared. Please try another image.';
    }
  }

  async function removePhoto(kind, dayId) {
    const key = photoKey(kind, dayId);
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
        if (selectedDay === dayId) {
          selectedImageLoad += 1;
          $('[data-remove-lesson-photo]')?.remove();
          showPhoto('practice-photo-preview-image', null, `Saved practice page for Day ${dayId}`);
          $('.practice-photo-preview .image-empty').hidden = false;
          $('#lesson-photo-status').textContent = 'Photo removed.';
        }
      }
    } catch (error) {
      const status = kind === 'day1' ? $('#day1-upload-status') : $('#lesson-photo-status');
      status.textContent = 'The photo could not be removed just now. Please try again.';
    }
  }

  function bindInteractions() {
    setupSelectionForm();
    $('.nav-cta').addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (state.completedDays.length === totalDays) {
        plan.show('the-journey');
      } else if (!state.setupComplete && !state.completedDays.length) {
        plan.show('welcome-setup');
        $('#setup-title').focus({ preventScroll: true });
      } else {
        selectLesson(nextPracticeDay().id);
      }
    });
    $('.map-board').addEventListener('click', handleDaySelection);
    document.addEventListener('change', event => {
      if (event.target.matches('[data-check]')) handleSelfCheck(event);
      if (event.target.matches('input[type="file"][data-upload-kind]')) handleUpload(event.target);
    });
    $('#practice-note').addEventListener('input', event => {
      const day = String(selectedDay);
      const note = event.currentTarget.value.slice(0, 500);
      if (note.trim()) state.notes[day] = note;
      else delete state.notes[day];
      saveState();
      $('#practice-note-status').textContent = !localStorageWorks
        ? 'This note is available for this visit only.'
        : note.trim()
        ? `Saved for Day ${selectedDay} in this browser.`
        : 'Your note will stay with this practice day.';
    });
    $('#practice-done').addEventListener('click', markPractice);
    $('#next-practice-button').addEventListener('click', () => {
      selectLesson(nextPracticeDay().id);
    });
    $('#copy-workbook').addEventListener('click', openTracingSheet);
    $('#continue-lesson').addEventListener('click', () => {
      if (state.completedDays.length < totalDays) selectLesson(nextPracticeDay().id);
      else plan.show('the-journey');
    });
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
    button.dataset.removeLessonPhoto = String(selectedDay);
    button.textContent = 'Remove this day’s photo';
    card.append(button);
  }


  function start() {
    selectedDay = nextPracticeDay().id;
    renderJourneyMap();
    bindInteractions();
    renderProfile();
    renderProgress();
    renderLesson();
    plan.start(state.setupComplete || state.completedDays.length ? 'lesson' : 'welcome-setup');
    renderStorageNote();
    mediaReady.then(async () => {
      await refreshDayOnePhoto();
      const lesson = lessons.find(item => item.id === selectedDay) || lessons[0];
      const blob = await loadPhoto(photoKey('lesson', lesson.id));
      if (blob) addLessonRemoveButton();
    });
  }

  start();
})();
