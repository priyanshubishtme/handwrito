// Estimate row geometry locally. Only measurements reach the card renderer.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
  const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const deviation = values => {
    const center = mean(values);
    return Math.sqrt(mean(values.map(value => (value - center) ** 2)));
  };
  const retry = 'I couldn’t separate the lines. Crop to 3–8 full lines of writing, with clear space between them, and try again.';

  // Compare each pixel to the paper around it to handle mild shadows.
  function findInk(pixels, w, h) {
    const gray = new Uint8Array(w * h);
    const stride = w + 1;
    const sum = new Uint32Array(stride * (h + 1));
    for (let y = 0; y < h; y++) {
      let total = 0;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        gray[i] = (pixels[i * 4] * 3 + pixels[i * 4 + 1] * 6 + pixels[i * 4 + 2]) / 10;
        total += gray[i];
        sum[(y + 1) * stride + x + 1] = total + sum[y * stride + x + 1];
      }
    }
    const xs = [], ys = [];
    const radius = Math.max(8, Math.round(w / 42));
    for (let y = 2; y < h - 2; y++) {
      const top = Math.max(0, y - radius), bottom = Math.min(h, y + radius);
      for (let x = 2; x < w - 2; x++) {
        const left = Math.max(0, x - radius), right = Math.min(w, x + radius);
        const area = sum[bottom * stride + right] - sum[top * stride + right]
          - sum[bottom * stride + left] + sum[top * stride + left];
        const paper = area / ((right - left) * (bottom - top));
        if (paper > 90 && gray[y * w + x] < paper - Math.max(30, paper * .20)) {
          xs.push(x);
          ys.push(y);
        }
      }
    }
    const ratio = xs.length / (w * h);
    if (ratio < .002 || ratio > .24) throw new Error(retry);
    return { xs, ys };
  }

  // Find the small camera tilt that gives the clearest horizontal bands.
  function measure(pixels, w, h) {
    const { xs, ys } = findInk(pixels, w, h);
    const pad = Math.ceil(w * .14);
    let rows, tilt, best = -1;
    for (let step = -24; step <= 24; step++) {
      const slope = step / 200;
      const histogram = new Uint16Array(h + 2 * pad);
      for (let i = 0; i < xs.length; i++) histogram[pad + ys[i] - Math.round(xs[i] * slope)]++;
      let contrast = 0;
      for (const n of histogram) contrast += Math.min(n, w * .45) ** 2;
      if (contrast > best) {
        best = contrast;
        rows = histogram;
        tilt = slope;
      }
    }
    const bands = [];
    const threshold = Math.max(5, Math.min(w * .04, mean(rows) * .46));
    for (let y = 0; y < rows.length; y++) {
      if (rows[y] < threshold || rows[y] > w * .62) continue;
      const last = bands.at(-1);
      if (!last || y - last.end > Math.max(2, Math.round(w / 280))) {
        bands.push({ start: y, end: y });
      } else last.end = y;
    }
    const lines = [];
    for (const { start, end } of bands) {
      const height = end - start + 1;
      if (height < Math.max(5, w * .008) || height > h * .32) continue;
      const cols = Array.from({ length: 14 }, () => []);
      const occupied = new Uint8Array(w);
      let count = 0;
      for (let i = 0; i < xs.length; i++) {
        const y = pad + ys[i] - Math.round(xs[i] * tilt);
        if (y < start || y > end || rows[y] > w * .62) continue;
        cols[Math.floor(xs[i] * cols.length / w)].push(y);
        occupied[xs[i]] = 1;
        count++;
      }
      const width = occupied.lastIndexOf(1) - occupied.indexOf(1) + 1;
      const filled = cols.filter(col => col.length >= Math.max(5, height * .4));
      const density = count / (width * height);
      if (filled.length < 4 || width < height * 3 || density < .025 || density > .56) continue;
      const centers = filled.map(col => median(col));
      lines.push({ height, center: median(centers), wobble: deviation(centers) / height });
    }
    if (lines.length < 3 || lines.length > 16) throw new Error(retry);
    const heights = lines.map(line => line.height);
    const gaps = lines.slice(1).map((line, i) => line.center - lines[i].center);
    const score = variation => Math.round(100 / (1 + (variation / .32) ** 1.6));
    return {
      rows: lines.length,
      values: [
        score(deviation(heights) / mean(heights)),
        score(deviation(gaps) / mean(gaps)),
        score(mean(lines.map(line => line.wobble)) * 1.25)
      ]
    };
  }

  async function analyse(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 20 * 1024 * 1024) {
      throw new Error('Choose a JPG, PNG or WebP under 20 MB.');
    }
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) throw new Error('This photo could not be opened. Try another image.');
    try {
      const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      const w = canvas.width = Math.round(bitmap.width * scale);
      const h = canvas.height = Math.round(bitmap.height * scale);
      if (w < 180 || h < 80) throw new Error('Use a larger, clearer photo of the page.');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(bitmap, 0, 0, w, h);
      return measure(ctx.getImageData(0, 0, w, h).data, w, h);
    } finally {
      bitmap.close();
    }
  }

  const metrics = ['Line height', 'Spacing', 'Alignment'];
  const tips = [
    'Draw two faint guides a small “o” apart. Keep the bodies of your short letters between them.',
    'Mark three evenly spaced dots down the left margin. Start one line beside each dot.',
    'Slip ruled paper under a blank sheet and let the bottom of each word follow the guide.'
  ];
  const characters = [
    ['The Shape Shifter', 'Your letters brought a whole size chart.', 'Every line has its own dress code.', 'Small, medium, large. One of each, please.'],
    ['The Space Cadet', 'Some lines want hugs. Others need space.', 'Who moved the furniture between lines?', 'Your rows are negotiating personal space.'],
    ['The Wave Rider', 'Your pen took the scenic route.', 'That baseline came with a surf report.', 'Your pen saw a hill and went for it.'],
    ['The Typesetter', 'Your printer is getting nervous.', 'Even the margins are standing up straight.', 'The ruler would like your autograph.'],
    ['The Smooth Operator', 'That pen has been practising in secret.', 'One more page and the pen gets a raise.', 'Your notebook just asked for an encore.']
  ];
  const card = $('score-card');
  const ctx = card.getContext('2d');
  const navy = '#193576', yellow = '#ffca38', cream = '#fffbee';
  const display = '"Bricolage Grotesque", sans-serif';
  function label(text, x, y, size, color, font = display, weight = 800, max = 945) {
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, max);
  }
  function bar(x, y, width, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, 17, 9);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // A hand-drawn ink blot with a different expression for each reaction.
  function sticker(mood) {
    ctx.save();
    ctx.translate(840, 265);
    ctx.rotate([-.14, .14, -.28][mood]);
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const theta = i * Math.PI / 16;
      const r = i % 2 ? 141 : 172;
      ctx.lineTo(Math.cos(theta) * r, Math.sin(theta) * r);
    }
    ctx.closePath();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = cream;
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.fillStyle = [yellow, '#ff9977', '#99e2c5'][mood];
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle = '#141210';
    ctx.lineWidth = 12;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(44 * side, -25, 12, 29, 0, 0, 2 * Math.PI);
      ctx.fill();
      if (mood === 1) {
        ctx.beginPath();
        ctx.moveTo(23 * side, -62);
        ctx.lineTo(71 * side, -80);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    if (mood === 2) ctx.ellipse(0, 49, 25, 30, 0, 0, 2 * Math.PI);
    else {
      ctx.moveTo(-64, mood ? 64 : 25);
      ctx.quadraticCurveTo(0, mood ? 2 : 115, 64, mood ? 64 : 25);
    }
    ctx.stroke();
    ctx.restore();
  }

  let result, reaction = 0, revision = 0, exportFile;
  function draw() {
    const values = result?.values || [88, 79, 91];
    const score = Math.round(mean(values));
    const weakest = values.indexOf(Math.min(...values));
    const character = characters[score >= 93 ? 3 : score >= 82 ? 4 : weakest];
    const line = character[reaction + 1];
    ctx.fillStyle = navy;
    ctx.fillRect(0, 0, 1080, 960);
    label('inkback.', 65, 93, 56, cream);
    label(result ? 'MY INK STYLE' : 'SAMPLE CARD', 338, 86, 30, yellow, '"DM Sans", sans-serif', 700);
    label(String(score), 57, 355, 269, cream);
    const offset = ctx.measureText(String(score)).width;
    label('/ 100', 68 + offset, 349, 60, yellow);
    label('Consistency score', 70, 417, 44, cream, '"DM Sans", sans-serif', 500);
    sticker(reaction);
    ctx.fillStyle = '#ffffff4d';
    ctx.fillRect(66, 476, 948, 3);
    label(character[0], 65, 591, 86, cream);
    label(line, 69, 681, 56, yellow, 'Caveat, cursive', 600);
    values.forEach((value, i) => {
      const x = 70 + i * 326;
      label(metrics[i], x, 785, 36, cream, '"DM Sans", sans-serif', 600);
      label(String(value), x + 212, 785, 36, yellow);
      bar(x, 815, 280, '#ffffff44');
      bar(x, 815, 2.8 * value, yellow);
    });
    label('HANDWRITING CLUB     ✳     INKBACK', 70, 911, 30, cream, '"DM Sans", sans-serif', 700);
    card.setAttribute('aria-label', (result ? '' : 'Sample. ') + score + ' out of 100. ' + character[0] + '. ' + line + ' ' +
      metrics.map((key, i) => key + ' ' + values[i]).join(', '));
    if (!result) return;
    card.dataset.reaction = line;
    $('score-tip').textContent = score >= 92
      ? 'Try the same passage at your everyday pace. See if the lines stay as consistent.'
      : tips[weakest];
    exportFile = null;
    $('share-score').hidden = true;
    const version = ++revision;
    card.toBlob(blob => {
      if (!blob || version !== revision) return;
      exportFile = new File([blob], 'inkback-score.png', { type: 'image/png' });
      $('share-score').hidden = !navigator.share || !navigator.canShare?.({ files: [exportFile] });
    });
  }

  const status = $('score-status');
  const drop = document.querySelector('.score-drop');
  const input = $('score-file');
  let request = 0;
  async function pick(file) {
    if (!file) return;
    const token = ++request;
    result = null;
    revision++;
    exportFile = null;
    $('score-result').hidden = true;
    $('score-label').textContent = 'Choose a photo ↑';
    status.removeAttribute('data-error');
    status.textContent = 'Looking for lines of ink…';
    draw();
    try {
      const data = await analyse(file);
      if (token !== request) return;
      result = data;
      reaction = Math.floor(Math.random() * 3);
      draw();
      $('score-result').hidden = false;
      $('score-label').textContent = 'Try another ↑';
      status.textContent = data.rows + ' lines detected · ' + Math.round(mean(data.values)) + '/100 for consistency.';
      if (matchMedia('(max-width: 760px)').matches) status.scrollIntoView({ block: 'start' });
    } catch (error) {
      if (token !== request) return;
      status.setAttribute('data-error', '');
      status.textContent = error.message || retry;
    }
  }
  input.addEventListener('change', () => {
    const file = input.files[0];
    input.value = '';
    pick(file);
  });
  drop.addEventListener('dragover', event => {
    event.preventDefault();
    drop.classList.add('dragging');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
  drop.addEventListener('drop', event => {
    event.preventDefault();
    drop.classList.remove('dragging');
    pick(event.dataTransfer.files[0]);
  });
  $('shuffle-score').addEventListener('click', () => {
    reaction = (reaction + 1 + Math.floor(Math.random() * 2)) % 3;
    draw();
    status.textContent = 'New reaction · ' + card.dataset.reaction;
  });
  $('save-score').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'inkback-score.png';
    link.href = card.toDataURL('image/png');
    link.click();
  });
  $('share-score').addEventListener('click', async () => {
    if (!exportFile) return;
    try {
      await navigator.share({ title: 'My Inkback score', files: [exportFile] });
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Sharing is unavailable. Save the card as a PNG instead.';
    }
  });
  draw();
  Promise.allSettled([
    document.fonts.load('600 56px Caveat'),
    document.fonts.load('800 86px "Bricolage Grotesque"'),
    document.fonts.load('600 36px "DM Sans"')
  ]).then(draw);
})();
