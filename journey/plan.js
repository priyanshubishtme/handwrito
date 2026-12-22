// Keep view routing independent of lesson progress and storage.
window.InkbackPlan = (() => {
  const views = {
    'welcome-setup': ['.setup-section'],
    lesson: ['.lesson-section'],
    'the-journey': ['.map-section'],
    progress: ['.journey-hero', '.progress-section'],
    photos: ['.day-one-section', '.photos-practice-section']
  };
  const hands = {
    cursive: ['Cursive', 'Dancing Script'],
    semi: ['Semi-cursive', 'Caveat'],
    print: ['BCR', 'Patrick Hand']
  };
  const scales = {
    normal: { size: 32, repeats: 4 },
    roomy: { size: 40, repeats: 3 },
    compact: { size: 26, repeats: 5 }
  };
  let setupLocked = false;

  function show(id, update = true) {
    if (!Object.hasOwn(views, id)) id = 'lesson';
    if (id === 'welcome-setup' && setupLocked) id = 'lesson';
    for (const [key, selectors] of Object.entries(views)) {
      for (const selector of selectors) {
        const dayOneUsesSnapshot = selector === '.photos-practice-section' && document.body.classList.contains('hide-practice-photo');
        document.querySelector(selector).hidden = key !== id || dayOneUsesSnapshot;
      }
    }
    for (const link of document.querySelectorAll('#views a')) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (update && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function start(initial) {
    const current = () => location.hash.slice(1) || initial;
    show(current(), false);
    window.addEventListener('popstate', () => show(current(), false));
    document.querySelector('main').addEventListener('click', event => {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor || !Object.hasOwn(views, anchor.hash.slice(1))) return;
      event.preventDefault();
      show(anchor.hash.slice(1));
    });
  }

  // Find horizontal bands of ink, ignoring isolated speckles.
  function estimate(image) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = Math.min(1600, Math.round(640 * image.height / image.width));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const bands = [];
    for (let y = 0; y < canvas.height; y++) {
      let dark = 0;
      for (let x = 12; x < 628; x++) {
        const i = 4 * (y * canvas.width + x);
        if (pixels[i] + pixels[i + 1] + pixels[i + 2] < 500) dark++;
      }
      if (dark < 8 || dark > 510) continue;
      const last = bands.at(-1);
      if (last && y - last.end < 4) last.end = y;
      else bands.push({ start: y, end: y });
    }
    const lines = bands.filter(band => band.end - band.start >= 6);
    if (lines.length < 2) return null;
    const height = lines.reduce((sum, line) => sum + line.end - line.start, 0) / lines.length;
    const pitch = (lines.at(-1).start - lines[0].start) / (lines.length - 1);
    if (height > 40 || height / pitch > .76) return 'roomy';
    return height < 19 ? 'compact' : 'normal';
  }

  const upload = document.querySelector('#sample-file');
  upload.addEventListener('change', async () => {
    const file = upload.files[0];
    if (!file) return;
    const feedback = document.querySelector('#sample-feedback');
    const scale = document.querySelector('#practice-scale');
    let image;
    try {
      if (file.size > 25000000) throw new Error();
      image = await createImageBitmap(file);
      if (file !== upload.files[0]) return;
      const result = estimate(image);
      if (!result) {
        feedback.textContent = 'Try a brighter photo with two distinct lines, or choose spacing below.';
        return;
      }
      scale.value = result;
      feedback.textContent = 'Suggested spacing is ' + result + '. Adjust below before saving.';
    } catch {
      feedback.textContent = 'Choose a readable JPG, PNG or WebP under 25 MB.';
    } finally {
      image?.close();
    }
  });

  function lockSetup(locked) {
    setupLocked = Boolean(locked);
    const tab = document.querySelector('#setup-tab');
    const form = document.querySelector('#setup-form');
    if (tab) {
      tab.setAttribute('aria-disabled', String(setupLocked));
      tab.querySelector('.setup-lock').textContent = setupLocked ? '· locked' : '· first visit';
    }
    if (form) {
      form.querySelectorAll('input, select, button').forEach(control => { control.disabled = setupLocked; });
      form.setAttribute('aria-disabled', String(setupLocked));
    }
  }

  return { hands, scales, start, show, lockSetup };
})();
