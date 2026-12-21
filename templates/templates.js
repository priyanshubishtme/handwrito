(() => {
  'use strict';

  const collections = [
    'Quotes',
    'Letters and cards',
    'Social media',
    'Study notes',
    'Festivals and wishes',
    'Announcements',
    'Promotions'
  ];

  const templates = [
    { id: 'quote-slow', category: 'Quotes', title: 'The slow way home', layout: 'quote', text: 'Take the slow way home.', kicker: 'A LITTLE REMINDER', paper: '#F5EEDC', ink: '#141210', accent: '#1C2F6B', font: 'Dancing Script', mark: '✳', preview: 'Take the<br><em>slow way</em><br>home.', style: 'plain' },
    { id: 'quote-small', category: 'Quotes', title: 'Small things', layout: 'quote', text: 'Small things make a life.', kicker: 'KEEP THIS CLOSE', paper: '#1C2F6B', ink: '#F5EEDC', accent: '#F2B826', font: 'Caveat', mark: '✦', preview: 'Small things<br>make a life.', style: 'blueprint' },
    { id: 'quote-bloom', category: 'Quotes', title: 'Let it bloom', layout: 'quote', text: 'Give good things time to bloom.', kicker: 'GROW AT YOUR PACE', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Kalam', mark: '❋', preview: 'Let it<br><em>bloom.</em>', style: 'plain' },

    { id: 'letter-thinking', category: 'Letters and cards', title: 'Thinking of you', layout: 'letter', text: 'Just a little note to say I’m thinking of you.', kicker: 'A NOTE FOR YOU', paper: '#FFFCF4', ink: '#141210', accent: '#1C2F6B', font: 'Caveat', mark: '♡', preview: 'Just a little<br>note for you.', style: 'ruled' },
    { id: 'letter-thanks', category: 'Letters and cards', title: 'A proper thank you', layout: 'letter', text: 'Thank you for showing up, and for making ordinary days feel lighter.', kicker: 'WITH GRATITUDE', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Homemade Apple', mark: '✉', preview: 'Thank you<br>for being here.', style: 'ruled' },
    { id: 'letter-birthday', category: 'Letters and cards', title: 'Birthday wishes', layout: 'letter', text: 'Another year of you. What a lovely thing to celebrate.', kicker: 'OPEN ON YOUR DAY', paper: '#DFE5F0', ink: '#141210', accent: '#1C2F6B', font: 'Dancing Script', mark: '✳', preview: 'Another year<br>of <em>you.</em>', style: 'ruled' },

    { id: 'social-moment', category: 'Social media', title: 'A moment to keep', layout: 'social-editorial', format: 'square', text: 'Somewhere between the first cup and the last light.', kicker: 'LITTLE MOMENTS · 01', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Caveat', mark: '↗', preview: 'A moment<br>to <em>keep.</em>', style: 'plain' },
    { id: 'social-sunday', category: 'Social media', title: 'Sunday note', layout: 'social-editorial', format: 'square', text: 'A slower Sunday is still a plan.', kicker: 'SUNDAY · TAKE YOUR TIME', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Patrick Hand', mark: '☼', preview: 'A slower<br>Sunday.', style: 'plain' },
    { id: 'social-caption', category: 'Social media', title: 'A caption in ink', layout: 'social-story', format: 'story', text: 'Wish you could hear this quiet.', kicker: 'FROM THE CAMERA ROLL', paper: '#141210', ink: '#F5EEDC', accent: '#F2B826', font: 'Dancing Script', mark: '✦', preview: 'Wish you<br>could hear<br>the quiet.', style: 'night' },
    { id: 'social-photo-diary', category: 'Social media', title: 'Photo diary', layout: 'social-photo', format: 'portrait', text: 'A little piece of today.', kicker: 'LIFE LATELY · 01', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Caveat', mark: '↗', preview: 'A little piece<br>of today.', style: 'plain', textY: 83, textSize: .063 },
    { id: 'social-carousel-notes', category: 'Social media', title: 'A softer week', layout: 'social-carousel', format: 'square', text: 'A softer week starts here.', kicker: 'NOTES TO KEEP · 01', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Kalam', mark: '↗', preview: 'A softer week<br>starts here.', style: 'plain', carouselText: 'A softer week starts here.\nKeep one small promise.\nLeave room to begin again.' },
    { id: 'social-product-drop', category: 'Social media', title: 'Small-batch drop', layout: 'social-product', format: 'portrait', text: 'Small batch, made slowly.', kicker: 'JUST MADE · 01', paper: '#141210', ink: '#F5EEDC', accent: '#F2B826', font: 'Caveat', mark: '01', preview: 'Made slowly.<br>Kept <em>close.</em>', style: 'night', textY: 70, textSize: .07 },
    { id: 'social-creator-tip', category: 'Social media', title: 'A note to save', layout: 'social-editorial', format: 'portrait', text: 'Save this for a day you need it.', kicker: 'A NOTE TO KEEP · 02', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Kalam', mark: '✳', preview: 'A note for<br>the days you<br><em>need it.</em>', style: 'plain', textY: 55, textSize: .083 },
    { id: 'social-story-prompt', category: 'Social media', title: 'A question for today', layout: 'social-story', format: 'story', text: 'What are you making room for?', kicker: 'A LITTLE CHECK-IN', paper: '#F2B826', ink: '#141210', accent: '#141210', font: 'Caveat', mark: '♡', preview: 'What are you<br>making room for?', style: 'plain', textY: 53, textSize: .09 },
    { id: 'social-event-story', category: 'Social media', title: 'You’re invited', layout: 'social-story', format: 'story', text: 'A little gathering, a lot to catch up on.', kicker: 'SAVE THE DATE · 06.21', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Dancing Script', mark: '✉', preview: 'You’re<br><em>invited.</em>', style: 'ruled', textY: 54, textSize: .09 },
    { id: 'social-video-cover', category: 'Social media', title: 'Make room to focus', layout: 'social-video', format: 'youtube', text: '3 ways to make room for focus.', kicker: 'A SMALL RESET · INKBACK', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Kalam', mark: '▶', preview: 'Make room<br>to <em>focus.</em>', style: 'plain', textX: 14, textY: 54, textAlign: 'left', textWidth: .64, textSize: .085 },
    { id: 'social-launch-post', category: 'Social media', title: 'A new thing is here', layout: 'social-product', format: 'portrait', text: 'A new little thing, made with care.', kicker: 'INTRODUCING · 01', paper: '#F2B826', ink: '#141210', accent: '#1C2F6B', font: 'Dancing Script', mark: '✦', preview: 'Made with<br><em>care.</em>', style: 'plain', textY: 69, textSize: .078 },
    { id: 'social-moodboard', category: 'Social media', title: 'Currently collecting', layout: 'social-editorial', format: 'square', text: 'Good light, slow mornings, fresh pages.', kicker: 'CURRENTLY COLLECTING · 03', paper: '#141210', ink: '#F5EEDC', accent: '#F2B826', font: 'Caveat', mark: '✳', preview: 'Good light.<br>Slow mornings.', style: 'night' },

    { id: 'notes-revision', category: 'Study notes', title: 'Revision, one thing at a time', layout: 'notes', text: 'ONE THING AT A TIME\nRead the page.\nMark what matters.\nTake a small break.', kicker: 'STUDY NOTE NO. 01', paper: '#FFFCF4', ink: '#141210', accent: '#1C2F6B', font: 'Patrick Hand', mark: '✓', preview: 'ONE THING AT A TIME<br>Read the page.<br>Mark what matters.', style: 'notebook' },
    { id: 'notes-ideas', category: 'Study notes', title: 'A page for ideas', layout: 'notes', text: 'QUESTIONS TO KEEP\nWhat surprised me?\nWhat do I want to try?\nWhat can wait until tomorrow?', kicker: 'THINKING ON PAPER', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Kalam', mark: '✎', preview: 'QUESTIONS TO KEEP<br>What surprised me?<br>What can wait?', style: 'notebook' },
    { id: 'notes-week', category: 'Study notes', title: 'A gentler study plan', layout: 'notes', text: 'THIS WEEK\nMon · Read the chapter\nTue · Make a few notes\nWed · Rest and reset', kicker: 'WEEKLY STUDY PAGE', paper: '#DFE5F0', ink: '#141210', accent: '#1C2F6B', font: 'Caveat', mark: '✦', preview: 'THIS WEEK<br>Read a little.<br>Rest a little.', style: 'notebook' },

    { id: 'festival-lanterns', category: 'Festivals and wishes', title: 'Light in every window', layout: 'festival', text: 'Wishing you a season full of light.', kicker: 'A LITTLE LIGHT FOR YOU', paper: '#1C2F6B', ink: '#F5EEDC', accent: '#F2B826', font: 'Dancing Script', mark: '✦', preview: 'A season<br>full of <em>light.</em>', style: 'blueprint' },
    { id: 'festival-new-year', category: 'Festivals and wishes', title: 'A fresh beginning', layout: 'festival', text: 'Here’s to new pages and good people.', kicker: 'HELLO, NEW YEAR', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Caveat', mark: '✳', preview: 'New pages.<br>Good people.', style: 'plain' },
    { id: 'festival-warm-wishes', category: 'Festivals and wishes', title: 'Warm wishes', layout: 'festival', text: 'May your home be warm and your table full.', kicker: 'SENDING WARMTH', paper: '#F5EEDC', ink: '#141210', accent: '#1C2F6B', font: 'Homemade Apple', mark: '❋', preview: 'Warmth for<br>your <em>home.</em>', style: 'plain' },

    { id: 'announce-open', category: 'Announcements', title: 'We’re open today', layout: 'announcement', text: 'We’re open today! Come by for a little hello.', kicker: 'A NOTE FROM OUR DOOR', paper: '#F5EEDC', ink: '#141210', accent: '#F2B826', font: 'Caveat', mark: '↗', preview: 'We’re open<br><em>today!</em>', style: 'plain' },
    { id: 'announce-new', category: 'Announcements', title: 'Something new is here', layout: 'announcement', text: 'A new chapter, made with care. More details soon.', kicker: 'SOMETHING IS GROWING', paper: '#DFE5F0', ink: '#1C2F6B', accent: '#F2B826', font: 'Dancing Script', mark: '✳', preview: 'Something<br><em>new.</em>', style: 'plain' },
    { id: 'announce-hours', category: 'Announcements', title: 'A small schedule change', layout: 'announcement', text: 'A quick heads-up: our hours are a little different this week.', kicker: 'A QUICK HEADS-UP', paper: '#1C2F6B', ink: '#F5EEDC', accent: '#F2B826', font: 'Patrick Hand', mark: 'i', preview: 'A small<br>schedule<br>change.', style: 'blueprint' },

    { id: 'promo-market', category: 'Promotions', title: 'Made for the market', layout: 'promo', text: 'Handmade, one small batch at a time.', kicker: 'A LITTLE SOMETHING SPECIAL', paper: '#F4E0A4', ink: '#141210', accent: '#1C2F6B', font: 'Caveat', mark: '✦', preview: 'Made by hand.<br><em>Made for you.</em>', style: 'plain' },
    { id: 'promo-thank-you', category: 'Promotions', title: 'A thank-you offer', layout: 'promo', text: 'A little thank-you: take 15% off your next order.', kicker: 'A THANK-YOU FROM US', paper: '#FFFCF4', ink: '#141210', accent: '#F2B826', font: 'Dancing Script', mark: '15%', preview: 'A little<br><em>thank-you.</em>', style: 'plain' },
    { id: 'promo-spring', category: 'Promotions', title: 'A fresh little find', layout: 'promo', text: 'Meet the new season’s favorite. Here for a little while.', kicker: 'JUST ARRIVED', paper: '#1C2F6B', ink: '#F5EEDC', accent: '#F2B826', font: 'Kalam', mark: '✳', preview: 'A fresh<br>little find.', style: 'blueprint' }
  ];

  const formats = {
    square: { name: 'Instagram square', w: 1080, h: 1080, outW: 1080, outH: 1080 },
    portrait: { name: 'Instagram portrait', w: 1080, h: 1350, outW: 1080, outH: 1350 },
    story: { name: 'Story', w: 1080, h: 1920, outW: 1080, outH: 1920 },
    youtube: { name: 'YouTube thumbnail', w: 1280, h: 720, outW: 1280, outH: 720 },
    a4: { name: 'A4 page', w: 1240, h: 1754, outW: 2480, outH: 3508 }
  };

  const storageKey = 'inkback-template-drafts-v1';
  const MAX_CAROUSEL_SLIDES = 12;
  const MAX_CAROUSEL_ZIP_BYTES = 60 * 1024 * 1024;
  const canvas = document.getElementById('design-canvas');
  const ctx = canvas.getContext('2d');
  const els = {
    menuToggle: document.getElementById('menu-toggle'),
    nav: document.querySelector('.nav'),
    navLinks: document.getElementById('nav-links'),
    search: document.getElementById('template-search'),
    formatFilter: document.getElementById('format-filter'),
    total: document.getElementById('template-total'),
    filterList: document.getElementById('filter-list'),
    grid: document.getElementById('template-grid'),
    count: document.getElementById('results-count'),
    empty: document.getElementById('empty-state'),
    designName: document.getElementById('current-design-name'),
    dimensions: document.getElementById('canvas-dimensions'),
    format: document.getElementById('format-select'),
    layerList: document.getElementById('layer-list'),
    layerText: document.getElementById('layer-text'),
    font: document.getElementById('font-select'),
    color: document.getElementById('text-color'),
    fontSize: document.getElementById('font-size'),
    fontSizeValue: document.getElementById('font-size-value'),
    paper: document.getElementById('paper-select'),
    cropPanel: document.getElementById('photo-crop-panel'),
    photoAspect: document.getElementById('photo-aspect'),
    photoZoom: document.getElementById('photo-zoom'),
    photoZoomValue: document.getElementById('photo-zoom-value'),
    photoCropX: document.getElementById('photo-crop-x'),
    photoCropXValue: document.getElementById('photo-crop-x-value'),
    photoCropY: document.getElementById('photo-crop-y'),
    photoCropYValue: document.getElementById('photo-crop-y-value'),
    resetPhotoCrop: document.getElementById('reset-photo-crop'),
    carouselText: document.getElementById('carousel-text'),
    carouselCount: document.getElementById('carousel-count'),
    downloadCarousel: document.getElementById('download-carousel'),
    draftSelect: document.getElementById('draft-select'),
    loadDraft: document.getElementById('load-draft'),
    status: document.getElementById('editor-status'),
    undo: document.getElementById('undo-button'),
    redo: document.getElementById('redo-button')
  };

  let activeCategory = 'All';
  let activeFormat = 'all';
  let state = makeProject(templates[0]);
  let activeDraftId = null;
  let undoStack = [];
  let redoStack = [];
  let textEditSnapshot = null;
  let textEditTimer = 0;
  let dragState = null;
  let isCarouselExporting = false;
  const imageCache = new Map();

  function makeProject(template) {
    return {
      name: template.title,
      templateId: template.id,
      layout: template.layout,
      kicker: template.kicker,
      themeAccent: template.accent,
      format: template.format || 'square',
      paper: template.paper,
      paperStyle: template.style,
      carouselText: template.carouselText || '',
      layers: [
        {
          id: makeId(), type: 'text', name: 'Main message', text: template.text,
          font: template.font, color: template.ink,
          x: template.textX ?? (template.layout === 'letter' || template.layout === 'notes' ? 24 : 50),
          y: template.textY ?? (template.layout === 'letter' ? 53 : template.layout === 'notes' ? 54 : 51),
          size: template.textSize ?? (template.layout === 'notes' ? .038 : .071),
          align: template.textAlign || (template.layout === 'letter' || template.layout === 'notes' ? 'left' : 'center'),
          maxWidth: template.textWidth ?? (template.layout === 'letter' || template.layout === 'notes' ? .68 : .78)
        },
        {
          id: makeId(), type: 'stamp', name: 'Little stamp', text: template.mark, color: template.accent,
          x: template.layout === 'social-story' ? 88 : template.layout === 'social-photo' ? 90 : 84,
          y: template.layout === 'social-story' ? 95 : template.layout === 'social-photo' ? 94 : 83,
          size: .07
        }
      ],
      selectedId: null
    };
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return `ink-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function setStatus(message) {
    els.status.textContent = message;
  }

  function getSelectedLayer() {
    return state.layers.find(layer => layer.id === state.selectedId) || null;
  }

  function snapshot() {
    return JSON.parse(JSON.stringify(state));
  }

  function pushUndo(savedState = snapshot()) {
    undoStack.push(JSON.stringify(savedState));
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function flushTextEdit() {
    window.clearTimeout(textEditTimer);
    if (textEditSnapshot) {
      pushUndo(textEditSnapshot);
      textEditSnapshot = null;
    }
  }

  function updateHistoryButtons() {
    els.undo.disabled = undoStack.length === 0;
    els.redo.disabled = redoStack.length === 0;
  }

  function undo() {
    flushTextEdit();
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(state));
    state = JSON.parse(undoStack.pop());
    renderEditor();
    setStatus('Undid the last change.');
    updateHistoryButtons();
  }

  function redo() {
    flushTextEdit();
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(state));
    state = JSON.parse(redoStack.pop());
    renderEditor();
    setStatus('Change restored.');
    updateHistoryButtons();
  }

  function mutate(change, message) {
    flushTextEdit();
    pushUndo();
    change();
    renderEditor();
    if (message) setStatus(message);
  }

  function renderFilters() {
    const options = ['All', ...collections];
    els.total.textContent = `01 — ${templates.length} DESIGNS`;
    els.filterList.innerHTML = options.map(category => {
      const amount = category === 'All' ? templates.length : templates.filter(item => item.category === category).length;
      return `<button class="filter-chip" type="button" data-category="${escapeHtml(category)}" aria-pressed="${category === activeCategory}">${escapeHtml(category)} <span aria-hidden="true">${amount}</span></button>`;
    }).join('');
  }

  function renderGallery() {
    const query = els.search.value.trim().toLowerCase();
    const visible = templates.filter(item => {
      const categoryMatches = activeCategory === 'All' || item.category === activeCategory;
      const formatMatches = activeFormat === 'all' || (item.format || 'square') === activeFormat;
      const searchMatches = !query || `${item.title} ${item.category} ${item.text} ${item.kicker} ${formats[item.format || 'square'].name}`.toLowerCase().includes(query);
      return categoryMatches && formatMatches && searchMatches;
    });
    els.count.textContent = `${visible.length} ${visible.length === 1 ? 'design' : 'designs'}`;
    els.empty.hidden = visible.length > 0;
    els.grid.innerHTML = visible.map(item => {
      const isSelected = state.templateId === item.id;
      const format = formats[item.format || 'square'];
      const ratio = `${format.w} / ${format.h}`;
      const artClass = ['template-preview-art', `is-${item.layout}`, item.style === 'blueprint' ? 'is-blueprint' : item.style === 'night' ? 'is-night' : ''].filter(Boolean).join(' ');
      return `<article class="template-card">
        <button class="template-card-button" type="button" data-template-id="${escapeHtml(item.id)}" aria-pressed="${isSelected}" aria-label="Preview and use ${escapeHtml(item.title)}, ${escapeHtml(item.category)}, ${escapeHtml(format.name)}">
          <span class="template-preview" style="--card-paper:${item.paper};--card-ink:${item.ink};--preview-accent:${item.accent};--card-rotate:${isSelected ? '0deg' : '-2deg'};--card-ratio:${ratio}">
            <span class="template-format-badge">${escapeHtml(format.name)} · ${format.outW.toLocaleString()} × ${format.outH.toLocaleString()}</span>
            <span class="${artClass}">
              <span class="preview-kicker">${escapeHtml(item.kicker)}</span>
              <span class="preview-copy">${item.preview}</span>
              <span class="preview-mark" aria-hidden="true">${escapeHtml(item.mark)}</span>
            </span>
          </span>
        </button>
        <div class="template-card-info"><div class="template-card-copy"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.category)} · ${escapeHtml(format.name)}</p></div><button class="template-use-label" type="button" data-template-id="${escapeHtml(item.id)}">${isSelected ? 'In editor ✓' : 'Use design ↗'}</button></div>
      </article>`;
    }).join('');
  }

  function renderEditor() {
    const format = formats[state.format] || formats.square;
    els.designName.textContent = state.name || 'Untitled design';
    els.format.value = state.format;
    els.paper.value = state.paper;
    els.dimensions.textContent = `${format.name} · ${format.outW.toLocaleString()} × ${format.outH.toLocaleString()}`;
    els.carouselText.value = state.carouselText || '';
    updateCarouselActions();
    renderLayerList();
    updateLayerControls();
    renderCanvas();
    updateHistoryButtons();
    renderGallery();
  }

  function renderLayerList() {
    if (!state.layers.length) {
      els.layerList.innerHTML = '<p class="layer-empty">No layers yet. Add text, a doodle, a stamp, or a photo.</p>';
      return;
    }
    els.layerList.innerHTML = state.layers.map((layer, index) => {
      const icon = layer.type === 'text' ? 'T' : layer.type === 'stamp' ? '✳' : layer.type === 'doodle' ? '〰' : '▧';
      return `<button class="layer-item" type="button" role="option" aria-selected="${layer.id === state.selectedId}" data-layer-id="${escapeHtml(layer.id)}"><span aria-hidden="true">${icon}</span><span>${escapeHtml(layer.name || `${layer.type} ${index + 1}`)}</span></button>`;
    }).join('');
  }

  function updateLayerControls() {
    const layer = getSelectedLayer();
    const isText = Boolean(layer && layer.type === 'text');
    const isImage = Boolean(layer && layer.type === 'image');
    els.layerText.disabled = !isText;
    els.font.disabled = !isText;
    els.color.disabled = !layer;
    els.fontSize.disabled = !layer;
    els.layerText.value = isText ? layer.text : '';
    if (isText) els.font.value = layer.font;
    if (layer) {
      els.color.value = isValidColor(layer.color) ? layer.color : '#141210';
      const sizePercent = isImage ? (layer.width || .46) / .46 * 100 : (layer.size || .071) / .071 * 100;
      els.fontSize.value = String(Math.round(sizePercent));
    } else {
      els.color.value = '#141210';
      els.fontSize.value = '100';
    }
    els.fontSizeValue.value = `${els.fontSize.value}%`;
    els.fontSizeValue.textContent = `${els.fontSize.value}%`;
    els.cropPanel.hidden = !isImage;
    [els.photoAspect, els.photoZoom, els.photoCropX, els.photoCropY, els.resetPhotoCrop].forEach(control => { control.disabled = !isImage; });
    if (isImage) {
      els.photoAspect.value = layer.cropAspect || 'original';
      els.photoZoom.value = String(Math.round((layer.cropZoom || 1) * 100));
      els.photoCropX.value = String(Math.round(layer.cropX ?? 50));
      els.photoCropY.value = String(Math.round(layer.cropY ?? 50));
    } else {
      els.photoAspect.value = 'original';
      els.photoZoom.value = '100';
      els.photoCropX.value = '50';
      els.photoCropY.value = '50';
    }
    updatePhotoCropOutputs();
    document.getElementById('layer-up').disabled = !layer || state.layers.indexOf(layer) === state.layers.length - 1;
    document.getElementById('layer-down').disabled = !layer || state.layers.indexOf(layer) === 0;
    document.getElementById('layer-delete').disabled = !layer;
  }

  function updatePhotoCropOutputs() {
    els.photoZoomValue.value = `${els.photoZoom.value}%`;
    els.photoZoomValue.textContent = `${els.photoZoom.value}%`;
    els.photoCropXValue.value = `${els.photoCropX.value}%`;
    els.photoCropXValue.textContent = `${els.photoCropX.value}%`;
    els.photoCropYValue.value = `${els.photoCropY.value}%`;
    els.photoCropYValue.textContent = `${els.photoCropY.value}%`;
  }

  function getCarouselLines() {
    return String(els.carouselText.value || '').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  }

  function updateCarouselActions() {
    const count = getCarouselLines().length;
    if (count > MAX_CAROUSEL_SLIDES) {
      els.carouselCount.textContent = `You have ${count} non-empty lines. Use 2–${MAX_CAROUSEL_SLIDES} slides per ZIP.`;
    } else if (count < 2) {
      els.carouselCount.textContent = 'Add at least two non-empty lines to make a carousel.';
    } else {
      els.carouselCount.textContent = `${count} slides ready. Each line becomes the main message on one page.`;
    }
    els.downloadCarousel.disabled = isCarouselExporting || count < 2 || count > MAX_CAROUSEL_SLIDES;
  }

  function isValidColor(value) {
    return /^#[0-9a-f]{6}$/i.test(value || '');
  }

  function isDarkColor(value) {
    if (!isValidColor(value)) return true;
    const channels = value.slice(1).match(/.{2}/g).map(channel => parseInt(channel, 16) / 255);
    const luminance = channels.map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
    return luminance[0] * .2126 + luminance[1] * .7152 + luminance[2] * .0722 < .22;
  }

  function renderCanvas() {
    const format = formats[state.format] || formats.square;
    if (canvas.width !== format.w) canvas.width = format.w;
    if (canvas.height !== format.h) canvas.height = format.h;
    drawScene(ctx, state, format.w, format.h, true);
  }

  function wrapText(context, text, maxWidth) {
    const output = [];
    String(text || '').split('\n').forEach(paragraph => {
      if (!paragraph) { output.push(''); return; }
      const words = paragraph.split(/\s+/);
      let line = '';
      words.forEach(word => {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > maxWidth) {
          output.push(line);
          line = word;
        } else {
          line = candidate;
        }
      });
      output.push(line);
    });
    return output.length ? output : [''];
  }

  function clippedFrame(context, width, height, inset, cut, color) {
    context.save();
    context.strokeStyle = color;
    context.lineWidth = Math.max(1, width * .0012);
    context.beginPath();
    context.moveTo(inset, inset + cut);
    context.lineTo(inset + cut, inset);
    context.lineTo(width - inset - cut, inset);
    context.lineTo(width - inset, inset + cut);
    context.lineTo(width - inset, height - inset - cut);
    context.lineTo(width - inset - cut, height - inset);
    context.lineTo(inset + cut, height - inset);
    context.lineTo(inset, height - inset - cut);
    context.closePath();
    context.stroke();
    context.restore();
  }

  function drawBaseArtwork(context, project, width, height) {
    const ink = project.paper === '#141210' ? '#F5EEDC' : project.layers.find(layer => layer.type === 'text')?.color || '#141210';
    const accent = project.themeAccent || '#1C2F6B';
    const isDark = project.paper === '#141210' || project.paper === '#1C2F6B';
    const lightInk = isDark ? '#F5EEDC' : ink;
    context.save();
    context.fillStyle = project.paper || '#F5EEDC';
    context.fillRect(0, 0, width, height);

    if (project.layout === 'notes') {
      context.strokeStyle = 'rgba(28,47,107,.12)';
      context.lineWidth = Math.max(1, width * .0007);
      for (let y = height * .22; y < height * .92; y += height * .055) {
        context.beginPath(); context.moveTo(width * .09, y); context.lineTo(width * .91, y); context.stroke();
      }
      context.strokeStyle = 'rgba(190,80,70,.35)';
      context.beginPath(); context.moveTo(width * .17, height * .12); context.lineTo(width * .17, height * .9); context.stroke();
    } else if (project.paperStyle === 'ruled') {
      context.strokeStyle = 'rgba(28,47,107,.09)';
      context.lineWidth = Math.max(1, width * .0006);
      for (let y = height * .19; y < height * .91; y += height * .063) {
        context.beginPath(); context.moveTo(width * .12, y); context.lineTo(width * .88, y); context.stroke();
      }
    }

    const frameColor = isDark ? 'rgba(245,238,220,.42)' : 'rgba(20,18,16,.22)';
    clippedFrame(context, width, height, width * .035, width * .022, frameColor);
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.font = `700 ${Math.max(10, width * .014)}px "DM Sans", sans-serif`;
    context.fillStyle = lightInk;
    context.globalAlpha = .72;
    context.fillText(String(project.kicker || 'A LITTLE REMINDER').toUpperCase(), width * .09, height * .105, width * .72);
    context.globalAlpha = 1;

    switch (project.layout) {
      case 'quote':
        context.fillStyle = accent;
        context.globalAlpha = .84;
        context.font = `600 ${width * .15}px Georgia, serif`;
        context.fillText('“', width * .085, height * .285);
        context.globalAlpha = 1;
        context.strokeStyle = accent;
        context.lineWidth = Math.max(2, width * .002);
        context.beginPath(); context.moveTo(width * .09, height * .86); context.lineTo(width * .31, height * .86); context.stroke();
        break;
      case 'letter':
        context.strokeStyle = accent;
        context.lineWidth = Math.max(1, width * .0015);
        context.beginPath(); context.moveTo(width * .09, height * .19); context.lineTo(width * .91, height * .19); context.stroke();
        context.fillStyle = accent;
        context.font = `600 ${width * .042}px "Dancing Script", cursive`;
        context.fillText('Dear you,', width * .12, height * .28);
        break;
      case 'social':
        context.fillStyle = accent;
        context.fillRect(width * .86, height * .20, width * .012, height * .18);
        context.fillStyle = lightInk;
        context.globalAlpha = .65;
        context.font = `700 ${width * .013}px "DM Sans", sans-serif`;
        context.textAlign = 'right';
        context.fillText('INKBACK  ·  A MOMENT', width * .9, height * .91);
        context.globalAlpha = 1;
        break;
      case 'social-editorial': {
        context.strokeStyle = accent;
        context.lineWidth = Math.max(2, width * .003);
        context.globalAlpha = .75;
        context.beginPath(); context.arc(width * .79, height * .31, width * .105, 0, Math.PI * 2); context.stroke();
        context.beginPath(); context.arc(width * .79, height * .31, width * .075, 0, Math.PI * 2); context.stroke();
        context.globalAlpha = 1;
        context.fillStyle = accent;
        context.fillRect(width * .09, height * .82, width * .16, Math.max(3, width * .006));
        context.font = `700 ${Math.max(9, width * .012)}px "DM Sans", sans-serif`;
        context.fillText('SAVE THIS NOTE  ·  INKB / 01', width * .09, height * .89, width * .74);
        break;
      }
      case 'social-photo': {
        const frameX = width * .105, frameY = height * .205, frameW = width * .79, frameH = height * .47;
        context.fillStyle = isDark ? '#30302D' : '#E6D9BC';
        context.fillRect(frameX, frameY, frameW, frameH);
        context.fillStyle = accent;
        context.globalAlpha = .42;
        context.beginPath(); context.arc(width * .68, height * .34, width * .16, 0, Math.PI * 2); context.fill();
        context.globalAlpha = .55;
        context.beginPath(); context.moveTo(frameX, frameY + frameH * .78); context.lineTo(width * .39, frameY + frameH * .28); context.lineTo(width * .60, frameY + frameH * .53); context.lineTo(width * .76, frameY + frameH * .34); context.lineTo(frameX + frameW, frameY + frameH * .76); context.lineTo(frameX + frameW, frameY + frameH); context.lineTo(frameX, frameY + frameH); context.closePath(); context.fill();
        context.globalAlpha = 1;
        context.strokeStyle = lightInk;
        context.lineWidth = Math.max(1, width * .0018);
        context.strokeRect(frameX, frameY, frameW, frameH);
        context.fillStyle = isDark ? '#F5EEDC' : '#141210';
        context.font = `700 ${Math.max(10, width * .014)}px "DM Sans", sans-serif`;
        context.textAlign = 'center';
        context.fillText('YOUR PHOTO GOES HERE', width * .5, frameY + frameH * .55);
        context.textAlign = 'left';
        break;
      }
      case 'social-carousel': {
        const slide = Math.max(1, Number(project.slideNumber) || 1);
        const total = Math.max(1, Number(project.slideCount) || 5);
        context.fillStyle = ink;
        context.font = `800 ${Math.max(12, width * .018)}px "DM Sans", sans-serif`;
        context.textAlign = 'right';
        context.fillText(`${String(slide).padStart(2, '0')}  /  ${String(total).padStart(2, '0')}`, width * .88, height * .13);
        context.textAlign = 'left';
        context.fillStyle = accent;
        context.fillRect(width * .09, height * .83, width * .82, Math.max(3, width * .005));
        context.fillStyle = ink;
        context.font = `700 ${Math.max(9, width * .012)}px "DM Sans", sans-serif`;
        context.fillText('SWIPE FOR THE NEXT NOTE  →', width * .09, height * .89, width * .8);
        break;
      }
      case 'social-story': {
        context.fillStyle = accent;
        const gap = width * .012, barW = (width * .82 - gap * 4) / 5;
        for (let index = 0; index < 5; index += 1) {
          context.globalAlpha = index === 0 ? 1 : .32;
          context.fillRect(width * .09 + index * (barW + gap), height * .105, barW, Math.max(3, width * .006));
        }
        context.globalAlpha = 1;
        context.font = `700 ${Math.max(9, width * .012)}px "DM Sans", sans-serif`;
        context.fillText('A MOMENT FOR YOURSELF', width * .09, height * .16, width * .8);
        context.strokeStyle = accent;
        context.lineWidth = Math.max(2, width * .003);
        context.strokeRect(width * .09, height * .83, width * .82, height * .065);
        context.textAlign = 'center';
        context.font = `700 ${Math.max(10, width * .014)}px "DM Sans", sans-serif`;
        context.fillText('TAP TO KEEP READING  ↗', width * .5, height * .864, width * .75);
        context.textAlign = 'left';
        break;
      }
      case 'social-product': {
        context.fillStyle = accent;
        context.beginPath(); context.arc(width * .5, height * .43, width * .22, 0, Math.PI * 2); context.fill();
        context.fillStyle = isDark ? '#141210' : '#F5EEDC';
        context.globalAlpha = .74;
        context.beginPath(); context.arc(width * .5, height * .43, width * .17, 0, Math.PI * 2); context.fill();
        context.globalAlpha = 1;
        context.strokeStyle = isDark ? '#F5EEDC' : '#141210';
        context.lineWidth = Math.max(2, width * .002);
        context.beginPath(); context.arc(width * .5, height * .43, width * .22, 0, Math.PI * 2); context.stroke();
        context.fillStyle = isDark ? '#F5EEDC' : '#141210';
        context.textAlign = 'center';
        context.font = `800 ${Math.max(10, width * .014)}px "DM Sans", sans-serif`;
        context.fillText('FEATURED FIND  ·  01', width * .5, height * .17);
        context.textAlign = 'left';
        break;
      }
      case 'social-video': {
        context.fillStyle = accent;
        context.fillRect(width * .75, height * .18, width * .16, height * .64);
        context.fillStyle = isDark ? '#141210' : '#F5EEDC';
        context.beginPath();
        context.moveTo(width * .805, height * .405); context.lineTo(width * .805, height * .595); context.lineTo(width * .88, height * .5); context.closePath(); context.fill();
        context.fillStyle = ink;
        context.font = `700 ${Math.max(9, width * .013)}px "DM Sans", sans-serif`;
        context.fillText('INKBACK · A SMALL RESET', width * .09, height * .88, width * .65);
        break;
      }
      case 'festival':
        context.strokeStyle = accent;
        context.fillStyle = accent;
        context.lineWidth = Math.max(2, width * .003);
        [[.82,.27],[.19,.74],[.79,.78],[.23,.29]].forEach(([x,y], index) => {
          const cx = width * x, cy = height * y, radius = width * (index % 2 ? .018 : .026);
          context.beginPath();
          for (let i = 0; i < 8; i += 1) {
            const angle = Math.PI * i / 4;
            const inner = i % 2 === 0 ? radius : radius * .45;
            const px = cx + Math.cos(angle) * inner;
            const py = cy + Math.sin(angle) * inner;
            if (i === 0) context.moveTo(px, py); else context.lineTo(px, py);
          }
          context.closePath(); context.stroke();
        });
        break;
      case 'announcement':
        context.fillStyle = accent;
        context.fillRect(width * .09, height * .17, width * .82, height * .012);
        context.fillRect(width * .09, height * .84, width * .33, height * .012);
        break;
      case 'promo':
        context.fillStyle = accent;
        context.beginPath();
        context.moveTo(width * .74, height * .035);
        context.lineTo(width * .965, height * .035);
        context.lineTo(width * .965, height * .21);
        context.closePath();
        context.fill();
        context.fillStyle = isDark ? '#141210' : '#F5EEDC';
        context.textAlign = 'center';
        context.font = `800 ${width * .018}px "DM Sans", sans-serif`;
        context.fillText('GOOD THINGS', width * .865, height * .1);
        break;
      default:
        break;
    }
    context.restore();
  }

  function imageAspectRatio(layer) {
    const ratios = { square: 1, portrait: 4 / 5, landscape: 16 / 9 };
    if (ratios[layer.cropAspect]) return ratios[layer.cropAspect];
    const image = getImage(layer.src);
    return layer.ratio || (image && image.naturalWidth && image.naturalHeight ? image.naturalWidth / image.naturalHeight : 1.2);
  }

  function layerMetrics(context, layer, width, height) {
    if (layer.type === 'text') {
      const fontSize = Math.max(10, (layer.size || .07) * width);
      context.save();
      context.font = `${fontSize}px "${layer.font || 'Caveat'}", cursive`;
      const maxWidth = Math.max(width * .16, (layer.maxWidth || .78) * width);
      const lines = wrapText(context, layer.text, maxWidth);
      const measured = Math.max(...lines.map(line => context.measureText(line || ' ').width));
      context.restore();
      const boxWidth = Math.min(maxWidth, Math.max(measured, fontSize * 1.2));
      return { width: boxWidth, height: fontSize * Math.max(1, lines.length) * 1.3, fontSize, lines };
    }
    if (layer.type === 'image') {
      const img = getImage(layer.src);
      const boxWidth = (layer.width || .42) * width;
      const ratio = imageAspectRatio(layer) || (img && img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.2);
      return { width: boxWidth, height: boxWidth / ratio };
    }
    const size = (layer.size || .07) * width;
    return { width: size * (layer.type === 'doodle' ? 2.4 : 1.5), height: size * 1.5 };
  }

  function layerBounds(context, layer, width, height) {
    const metrics = layerMetrics(context, layer, width, height);
    const x = (layer.x / 100) * width;
    const y = (layer.y / 100) * height;
    return {
      x: layer.type === 'text' && layer.align === 'left' ? x : x - metrics.width / 2,
      y: y - metrics.height / 2,
      width: metrics.width,
      height: metrics.height,
      centerX: x,
      centerY: y
    };
  }

  function getImage(source) {
    if (!source) return null;
    if (imageCache.has(source)) return imageCache.get(source);
    const image = new Image();
    image.onload = () => renderCanvas();
    image.src = source;
    imageCache.set(source, image);
    return image;
  }

  function drawLayer(context, layer, project, width, height) {
    const x = (layer.x / 100) * width;
    const y = (layer.y / 100) * height;
    context.save();
    context.translate(x, y);
    context.rotate(((layer.rotation || 0) * Math.PI) / 180);
    context.globalAlpha = Number.isFinite(layer.opacity) ? layer.opacity : 1;

    if (layer.type === 'text') {
      const size = Math.max(10, (layer.size || .07) * width);
      const maxWidth = Math.max(width * .16, (layer.maxWidth || .78) * width);
      context.fillStyle = layer.color || '#141210';
      context.font = `${size}px "${layer.font || 'Caveat'}", cursive`;
      context.textAlign = layer.align || 'center';
      context.textBaseline = 'middle';
      const lines = wrapText(context, layer.text, maxWidth);
      const lineHeight = size * 1.3;
      const firstY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, index) => context.fillText(line, 0, firstY + index * lineHeight, maxWidth));
    } else if (layer.type === 'stamp') {
      const size = Math.max(12, (layer.size || .07) * width);
      context.fillStyle = layer.color || project.themeAccent || '#1C2F6B';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = `${size}px "DM Sans", sans-serif`;
      context.fillText(layer.text || '✳', 0, 0);
    } else if (layer.type === 'doodle') {
      const size = Math.max(10, (layer.size || .07) * width);
      context.strokeStyle = layer.color || project.themeAccent || '#1C2F6B';
      context.lineWidth = Math.max(2, size * .07);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.beginPath();
      context.moveTo(-size * 1.15, size * .08);
      context.bezierCurveTo(-size * .7, -size * .45, -size * .35, size * .52, 0, size * .05);
      context.bezierCurveTo(size * .32, -size * .42, size * .65, size * .48, size * 1.15, -size * .04);
      context.stroke();
    } else if (layer.type === 'image') {
      const image = getImage(layer.src);
      if (image && image.complete && image.naturalWidth) {
        const frame = layerMetrics(context, layer, width, height);
        const frameWidth = frame.width;
        const frameHeight = frame.height;
        const zoom = Math.max(1, Number(layer.cropZoom) || 1);
        const coverScale = Math.max(frameWidth / image.naturalWidth, frameHeight / image.naturalHeight) * zoom;
        const sourceWidth = Math.min(image.naturalWidth, frameWidth / coverScale);
        const sourceHeight = Math.min(image.naturalHeight, frameHeight / coverScale);
        const focalX = Math.max(0, Math.min(100, Number(layer.cropX ?? 50))) / 100;
        const focalY = Math.max(0, Math.min(100, Number(layer.cropY ?? 50))) / 100;
        const sourceX = (image.naturalWidth - sourceWidth) * focalX;
        const sourceY = (image.naturalHeight - sourceHeight) * focalY;

        context.save();
        context.beginPath();
        context.rect(-frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight);
        context.clip();
        context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, -frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight);
        context.restore();
        context.strokeStyle = 'rgba(20,18,16,.38)';
        context.lineWidth = Math.max(1, width * .0015);
        context.strokeRect(-frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight);
      }
    }
    context.restore();
  }

  function drawSelection(context, layer, width, height) {
    const bounds = layerBounds(context, layer, width, height);
    const padding = Math.max(6, width * .008);
    context.save();
    context.translate(bounds.centerX, bounds.centerY);
    context.rotate(((layer.rotation || 0) * Math.PI) / 180);
    context.strokeStyle = '#1C2F6B';
    context.lineWidth = Math.max(1, width * .0015);
    context.setLineDash([width * .008, width * .005]);
    const leftOffset = layer.type === 'text' && layer.align === 'left' ? bounds.width / 2 : 0;
    context.strokeRect(-bounds.width / 2 - padding + leftOffset, -bounds.height / 2 - padding, bounds.width + padding * 2, bounds.height + padding * 2);
    context.setLineDash([]);
    context.fillStyle = '#F2B826';
    const handleSize = Math.max(7, width * .01);
    const left = -bounds.width / 2 - padding + leftOffset;
    const right = left + bounds.width + padding * 2;
    const top = -bounds.height / 2 - padding;
    const bottom = bounds.height / 2 + padding;
    [[left, top], [right, top], [left, bottom], [right, bottom]].forEach(([px, py]) => {
      context.fillRect(px - handleSize / 2, py - handleSize / 2, handleSize, handleSize);
      context.strokeStyle = '#1C2F6B';
      context.strokeRect(px - handleSize / 2, py - handleSize / 2, handleSize, handleSize);
    });
    context.restore();
  }

  function drawScene(context, project, width, height, showSelection) {
    context.clearRect(0, 0, width, height);
    drawBaseArtwork(context, project, width, height);
    project.layers.forEach(layer => drawLayer(context, layer, project, width, height));
    if (showSelection) {
      const selected = project.layers.find(layer => layer.id === project.selectedId);
      if (selected) drawSelection(context, selected, width, height);
    }
  }

  function setActiveTemplate(id) {
    const template = templates.find(item => item.id === id);
    if (!template) return;
    flushTextEdit();
    state = makeProject(template);
    state.selectedId = state.layers[0].id;
    activeDraftId = null;
    undoStack = [];
    redoStack = [];
    renderEditor();
    setStatus(`${template.title} is ready to make your own.`);
  }

  function selectLayer(id) {
    if (!state.layers.some(layer => layer.id === id)) return;
    flushTextEdit();
    state.selectedId = id;
    renderLayerList();
    updateLayerControls();
    renderCanvas();
  }

  function addLayer(type) {
    const layer = {
      id: makeId(), type, name: '', x: 50, y: 48, size: .07, color: state.themeAccent || '#1C2F6B'
    };
    if (type === 'text') {
      layer.name = `Text ${state.layers.filter(item => item.type === 'text').length + 1}`;
      layer.text = 'Write something lovely.';
      layer.font = 'Caveat';
      layer.color = '#141210';
      layer.align = 'center';
      layer.maxWidth = .78;
      layer.size = .064;
    } else if (type === 'stamp') {
      const stamps = ['✳', '♡', '✦', '☼', '✉', '✓'];
      layer.name = `Stamp ${state.layers.filter(item => item.type === 'stamp').length + 1}`;
      layer.text = stamps[state.layers.filter(item => item.type === 'stamp').length % stamps.length];
      layer.size = .075;
    } else if (type === 'doodle') {
      layer.name = `Doodle ${state.layers.filter(item => item.type === 'doodle').length + 1}`;
      layer.size = .08;
    }
    mutate(() => {
      state.layers.push(layer);
      state.selectedId = layer.id;
    }, `${layer.name} added. Drag it into place.`);
  }

  function changeLayerOrder(direction) {
    const index = state.layers.findIndex(layer => layer.id === state.selectedId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= state.layers.length) return;
    mutate(() => {
      const [layer] = state.layers.splice(index, 1);
      state.layers.splice(nextIndex, 0, layer);
    }, direction > 0 ? 'Layer brought forward.' : 'Layer sent backward.');
  }

  function deleteSelectedLayer() {
    const layer = getSelectedLayer();
    if (!layer) return;
    mutate(() => {
      const index = state.layers.indexOf(layer);
      state.layers.splice(index, 1);
      state.selectedId = state.layers[Math.min(index, state.layers.length - 1)]?.id || null;
    }, `${layer.name || 'Layer'} removed.`);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function hitTest(point) {
    for (let index = state.layers.length - 1; index >= 0; index -= 1) {
      const layer = state.layers[index];
      const bounds = layerBounds(ctx, layer, canvas.width, canvas.height);
      const pad = Math.max(12, canvas.width * .012);
      if (point.x >= bounds.x - pad && point.x <= bounds.x + bounds.width + pad && point.y >= bounds.y - pad && point.y <= bounds.y + bounds.height + pad) return layer;
    }
    return null;
  }

  function onCanvasPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const point = canvasPoint(event);
    const layer = hitTest(point);
    if (!layer) {
      state.selectedId = null;
      dragState = null;
      renderLayerList();
      updateLayerControls();
      renderCanvas();
      return;
    }
    selectLayer(layer.id);
    dragState = {
      id: layer.id,
      offsetX: point.x - (layer.x / 100) * canvas.width,
      offsetY: point.y - (layer.y / 100) * canvas.height,
      before: snapshot(),
      moved: false
    };
    canvas.setPointerCapture?.(event.pointerId);
  }

  function onCanvasPointerMove(event) {
    if (!dragState) return;
    const point = canvasPoint(event);
    const layer = state.layers.find(item => item.id === dragState.id);
    if (!layer) return;
    const nextX = point.x - dragState.offsetX;
    const nextY = point.y - dragState.offsetY;
    if (!dragState.moved && Math.hypot(nextX - (layer.x / 100) * canvas.width, nextY - (layer.y / 100) * canvas.height) > 2) {
      dragState.moved = true;
      pushUndo(dragState.before);
    }
    if (!dragState.moved) return;
    layer.x = Math.max(2, Math.min(98, (nextX / canvas.width) * 100));
    layer.y = Math.max(2, Math.min(98, (nextY / canvas.height) * 100));
    renderCanvas();
  }

  function onCanvasPointerUp() {
    if (dragState && dragState.moved) {
      renderLayerList();
      setStatus('Layer moved.');
    }
    dragState = null;
  }

  function nudgeSelectedLayer(dx, dy) {
    const layer = getSelectedLayer();
    if (!layer) return;
    mutate(() => {
      layer.x = Math.max(2, Math.min(98, layer.x + dx));
      layer.y = Math.max(2, Math.min(98, layer.y + dy));
    }, 'Layer nudged into place.');
  }

  function readDrafts() {
    try {
      const raw = localStorage.getItem(storageKey);
      const drafts = raw ? JSON.parse(raw) : [];
      return Array.isArray(drafts) ? drafts : [];
    } catch (error) {
      return [];
    }
  }

  function writeDrafts(drafts) {
    localStorage.setItem(storageKey, JSON.stringify(drafts.slice(-24)));
  }

  function refreshDraftOptions() {
    const drafts = readDrafts();
    if (!drafts.length) {
      els.draftSelect.innerHTML = '<option value="">No drafts saved yet</option>';
      els.loadDraft.disabled = true;
      return;
    }
    els.draftSelect.innerHTML = '<option value="">Choose a saved draft…</option>' + drafts.slice().reverse().map(draft => `<option value="${escapeHtml(draft.id)}">${escapeHtml(draft.name || 'Untitled design')}</option>`).join('');
    els.draftSelect.value = activeDraftId && drafts.some(draft => draft.id === activeDraftId) ? activeDraftId : '';
    els.loadDraft.disabled = !els.draftSelect.value;
  }

  function saveDraft(duplicate) {
    flushTextEdit();
    const drafts = readDrafts();
    const savedProject = snapshot();
    let id = duplicate || !activeDraftId ? makeId() : activeDraftId;
    if (duplicate) savedProject.name = `Copy of ${savedProject.name || 'Untitled design'}`;
    const entry = { id, name: savedProject.name || 'Untitled design', updatedAt: new Date().toISOString(), project: savedProject };
    const oldIndex = drafts.findIndex(draft => draft.id === id);
    if (oldIndex >= 0) drafts.splice(oldIndex, 1);
    drafts.push(entry);
    try {
      writeDrafts(drafts);
      activeDraftId = id;
      if (duplicate) state.name = savedProject.name;
      renderEditor();
      refreshDraftOptions();
      setStatus(duplicate ? 'A copy was saved in this browser.' : 'Draft saved in this browser.');
    } catch (error) {
      setStatus('Draft could not be saved. Browser storage may be full; try removing a large photo.');
    }
  }

  function loadSelectedDraft() {
    const selectedId = els.draftSelect.value;
    const draft = readDrafts().find(item => item.id === selectedId);
    if (!draft || !draft.project) return;
    flushTextEdit();
    state = draft.project;
    state.layers = Array.isArray(state.layers) ? state.layers : [];
    state.carouselText = typeof state.carouselText === 'string' ? state.carouselText : '';
    state.selectedId = state.selectedId && state.layers.some(layer => layer.id === state.selectedId) ? state.selectedId : state.layers.find(layer => layer.type === 'text')?.id || state.layers[0]?.id || null;
    if (!formats[state.format]) state.format = 'square';
    activeDraftId = draft.id;
    undoStack = [];
    redoStack = [];
    renderEditor();
    refreshDraftOptions();
    setStatus(`Opened “${state.name || 'Untitled design'}”.`);
  }

  function loadImageFromFile(file) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!file || !allowedTypes.includes(file.type)) {
      setStatus('Choose a JPG, PNG, or WEBP photo.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setStatus('That photo could not be read. Try another image.');
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => setStatus('That photo could not be opened. Try another image.');
      image.onload = () => {
        const limit = 1400;
        const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight));
        const resized = document.createElement('canvas');
        resized.width = Math.max(1, Math.round(image.naturalWidth * scale));
        resized.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const resizeContext = resized.getContext('2d');
        resizeContext.fillStyle = '#FFFFFF';
        resizeContext.fillRect(0, 0, resized.width, resized.height);
        resizeContext.drawImage(image, 0, 0, resized.width, resized.height);
        const source = resized.toDataURL('image/jpeg', .84);
        const isPhotoLayout = state.layout === 'social-photo';
        const layer = {
          id: makeId(), type: 'image', name: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Photo',
          src: source, x: 50, y: isPhotoLayout ? 43 : 49, width: isPhotoLayout ? .78 : .46, ratio: resized.width / resized.height,
          cropAspect: isPhotoLayout ? 'landscape' : 'original', cropZoom: 1, cropX: 50, cropY: 50,
          opacity: 1, rotation: 0
        };
        imageCache.delete(source);
        mutate(() => {
          const mainTextIndex = isPhotoLayout ? state.layers.findIndex(item => item.type === 'text') : -1;
          if (mainTextIndex >= 0) state.layers.splice(mainTextIndex, 0, layer);
          else state.layers.push(layer);
          state.selectedId = layer.id;
        }, 'Photo added. It stays on this device.');
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function downloadImage(type) {
    const format = formats[state.format] || formats.square;
    const output = document.createElement('canvas');
    output.width = format.outW;
    output.height = format.outH;
    const outputContext = output.getContext('2d');
    drawScene(outputContext, state, output.width, output.height, false);
    const mime = type === 'jpg' ? 'image/jpeg' : 'image/png';
    const extension = type === 'jpg' ? 'jpg' : 'png';
    output.toBlob(blob => {
      if (!blob) {
        setStatus('The image could not be exported. Try a smaller photo or another format.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const slug = (state.name || 'inkback-design').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'inkback-design';
      link.href = url;
      link.download = `${slug}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setStatus(`${extension.toUpperCase()} downloaded at ${format.outW} × ${format.outH}.`);
    }, mime, type === 'jpg' ? .94 : undefined);
  }

  function canvasToPng(canvasElement) {
    return new Promise((resolve, reject) => {
      try {
        canvasElement.toBlob(blob => blob ? resolve(blob) : reject(new Error('The browser could not render one of the slides. Try a smaller canvas size.')), 'image/png');
      } catch (error) {
        reject(new Error('The browser could not render one of the slides. Try a smaller canvas size.'));
      }
    });
  }

  async function waitForProjectImages(project) {
    for (const layer of project.layers.filter(item => item.type === 'image')) {
      const image = getImage(layer.src);
      if (!image) continue;
      if (image.complete) {
        if (!image.naturalWidth) throw new Error(`Photo “${layer.name || 'Photo'}” could not be loaded.`);
        continue;
      }
      await new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', () => reject(new Error(`Photo “${layer.name || 'Photo'}” could not be loaded.`)), { once: true });
        if (image.complete) {
          if (image.naturalWidth) resolve();
          else reject(new Error(`Photo “${layer.name || 'Photo'}” could not be loaded.`));
        }
      });
    }
  }

  async function renderProjectPng(project) {
    const format = formats[project.format] || formats.square;
    const output = document.createElement('canvas');
    output.width = format.outW;
    output.height = format.outH;
    const outputContext = output.getContext('2d');
    if (!outputContext) throw new Error('Your browser could not prepare the export canvas.');
    drawScene(outputContext, project, output.width, output.height, false);
    const blob = await canvasToPng(output);
    output.width = 1;
    output.height = 1;
    return blob;
  }


  function makeStoredZip(files) {
    return window.InkbackZip.createStoredZip(files);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadCarouselZip() {
    const lines = getCarouselLines();
    if (lines.length < 2 || lines.length > MAX_CAROUSEL_SLIDES) {
      updateCarouselActions();
      setStatus(`A carousel needs 2–${MAX_CAROUSEL_SLIDES} non-empty slide lines.`);
      return;
    }
    const projectSnapshot = snapshot();
    const messageLayer = projectSnapshot.layers.find(layer => layer.type === 'text' && layer.name === 'Main message')
      || projectSnapshot.layers.find(layer => layer.type === 'text');
    if (!messageLayer) {
      setStatus('Add a text layer before exporting a carousel.');
      return;
    }

    isCarouselExporting = true;
    updateCarouselActions();
    const files = [];
    let totalBytes = 0;
    const slug = (projectSnapshot.name || 'inkback-design').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'inkback-design';
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      await waitForProjectImages(projectSnapshot);
      for (let index = 0; index < lines.length; index += 1) {
        const slideProject = JSON.parse(JSON.stringify(projectSnapshot));
        const slideMessage = slideProject.layers.find(layer => layer.id === messageLayer.id);
        slideMessage.text = lines[index];
        slideProject.slideNumber = index + 1;
        slideProject.slideCount = lines.length;
        const blob = await renderProjectPng(slideProject);
        totalBytes += blob.size;
        if (totalBytes > MAX_CAROUSEL_ZIP_BYTES) {
          throw new Error('The carousel is larger than 60 MB. Choose a smaller canvas size or export fewer slides.');
        }
        files.push({
          name: `${slug}-slide-${String(index + 1).padStart(2, '0')}.png`,
          data: new Uint8Array(await blob.arrayBuffer())
        });
        setStatus(`Preparing carousel: ${index + 1} of ${lines.length} slides…`);
      }
      const zip = makeStoredZip(files);
      triggerDownload(zip, `${slug}-carousel.zip`);
      setStatus(`Carousel downloaded as a ZIP with ${files.length} PNG slides.`);
    } catch (error) {
      setStatus(`Carousel export failed: ${error instanceof Error ? error.message : 'Try a smaller canvas or fewer slides.'}`);
    } finally {
      isCarouselExporting = false;
      updateCarouselActions();
    }
  }

  function init() {
    renderFilters();
    state.selectedId = state.layers[0].id;
    // A note sent from Write arrives through session storage and is applied to the starter design.
    try {
      const incoming = JSON.parse(sessionStorage.getItem('inkback-write-template-draft') || 'null');
      if (incoming && typeof incoming.message === 'string') {
        const textLayer = state.layers.find(layer => layer.type === 'text');
        if (textLayer) {
          textLayer.text = incoming.message.slice(0, 220);
          state.name = 'A note from Write';
          const fontsByStyle = { neat: 'Caveat', cursive: 'Homemade Apple', quick: 'Reenie Beanie', hindi: 'Kalam' };
          if (fontsByStyle[incoming.style]) textLayer.font = fontsByStyle[incoming.style];
          if (/^#[0-9a-f]{6}$/i.test(incoming.ink || '')) textLayer.color = incoming.ink;
        }
        sessionStorage.removeItem('inkback-write-template-draft');
      }
    } catch (error) {
      // A blocked or expired handoff simply leaves the selected template unchanged.
    }
    renderEditor();
    refreshDraftOptions();


    els.filterList.addEventListener('click', event => {
      const button = event.target.closest('[data-category]');
      if (!button) return;
      activeCategory = button.dataset.category;
      renderFilters();
      renderGallery();
    });
    els.search.addEventListener('input', renderGallery);
    els.formatFilter.addEventListener('change', () => {
      activeFormat = els.formatFilter.value;
      renderGallery();
    });
    els.grid.addEventListener('click', event => {
      const button = event.target.closest('[data-template-id]');
      if (!button) return;
      setActiveTemplate(button.dataset.templateId);
      document.getElementById('template-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.addEventListener('keydown', event => {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        event.preventDefault();
        els.search.focus();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        event.preventDefault();
        if (event.shiftKey) redo(); else undo();
      }
    });

    els.layerList.addEventListener('click', event => {
      const option = event.target.closest('[data-layer-id]');
      if (option) selectLayer(option.dataset.layerId);
    });
    els.layerText.addEventListener('input', () => {
      const layer = getSelectedLayer();
      if (!layer || layer.type !== 'text') return;
      if (!textEditSnapshot) textEditSnapshot = snapshot();
      layer.text = els.layerText.value;
      layer.name = layer.name || 'Text';
      renderCanvas();
      window.clearTimeout(textEditTimer);
      textEditTimer = window.setTimeout(flushTextEdit, 550);
      setStatus('Text updated.');
    });
    els.font.addEventListener('change', () => {
      const layer = getSelectedLayer();
      if (layer?.type !== 'text') return;
      mutate(() => { layer.font = els.font.value; }, 'Handwriting style updated.');
    });
    els.color.addEventListener('input', () => {
      const layer = getSelectedLayer();
      if (!layer) return;
      if (!textEditSnapshot) textEditSnapshot = snapshot();
      layer.color = els.color.value;
      renderCanvas();
      window.clearTimeout(textEditTimer);
      textEditTimer = window.setTimeout(flushTextEdit, 550);
    });
    els.fontSize.addEventListener('input', () => {
      const layer = getSelectedLayer();
      if (!layer) return;
      if (!textEditSnapshot) textEditSnapshot = snapshot();
      const scale = Number(els.fontSize.value) / 100;
      if (layer.type === 'image') layer.width = .46 * scale;
      else layer.size = .071 * scale;
      els.fontSizeValue.value = `${els.fontSize.value}%`;
      els.fontSizeValue.textContent = `${els.fontSize.value}%`;
      renderCanvas();
      window.clearTimeout(textEditTimer);
      textEditTimer = window.setTimeout(flushTextEdit, 550);
    });
    els.photoAspect.addEventListener('change', () => {
      if (getSelectedLayer()?.type !== 'image') return;
      mutate(() => { getSelectedLayer().cropAspect = els.photoAspect.value; }, 'Photo frame shape updated.');
    });
    const updatePhotoCrop = (property, value) => {
      const layer = getSelectedLayer();
      if (!layer || layer.type !== 'image') return;
      if (!textEditSnapshot) textEditSnapshot = snapshot();
      layer[property] = value;
      updatePhotoCropOutputs();
      renderCanvas();
      window.clearTimeout(textEditTimer);
      textEditTimer = window.setTimeout(flushTextEdit, 550);
    };
    els.photoZoom.addEventListener('input', () => updatePhotoCrop('cropZoom', Number(els.photoZoom.value) / 100));
    els.photoCropX.addEventListener('input', () => updatePhotoCrop('cropX', Number(els.photoCropX.value)));
    els.photoCropY.addEventListener('input', () => updatePhotoCrop('cropY', Number(els.photoCropY.value)));
    els.resetPhotoCrop.addEventListener('click', () => {
      if (getSelectedLayer()?.type !== 'image') return;
      mutate(() => {
        const layer = getSelectedLayer();
        layer.cropAspect = 'original';
        layer.cropZoom = 1;
        layer.cropX = 50;
        layer.cropY = 50;
      }, 'Photo crop reset.');
    });
    els.carouselText.addEventListener('input', () => {
      if (!textEditSnapshot) textEditSnapshot = snapshot();
      state.carouselText = els.carouselText.value;
      updateCarouselActions();
      window.clearTimeout(textEditTimer);
      textEditTimer = window.setTimeout(flushTextEdit, 550);
    });
    els.paper.addEventListener('change', () => mutate(() => {
      const previousPaper = state.paper;
      const nextPaper = els.paper.value;
      const wasDark = previousPaper === '#141210' || previousPaper === '#1C2F6B';
      const isDark = nextPaper === '#141210' || nextPaper === '#1C2F6B';
      state.layers.forEach(layer => {
        if (layer.type !== 'text') return;
        if (isDark && isDarkColor(layer.color)) layer.color = '#F5EEDC';
        else if (wasDark && !isDark && layer.color === '#F5EEDC') layer.color = '#141210';
      });
      state.paper = nextPaper;
    }, 'Paper color updated.'));
    els.format.addEventListener('change', () => mutate(() => { state.format = els.format.value; }, `${formats[els.format.value].name} selected.`));
    document.getElementById('add-text').addEventListener('click', () => addLayer('text'));
    document.getElementById('add-doodle').addEventListener('click', () => addLayer('doodle'));
    document.getElementById('add-stamp').addEventListener('click', () => addLayer('stamp'));
    document.getElementById('layer-up').addEventListener('click', () => changeLayerOrder(1));
    document.getElementById('layer-down').addEventListener('click', () => changeLayerOrder(-1));
    document.getElementById('layer-delete').addEventListener('click', deleteSelectedLayer);
    document.getElementById('photo-upload').addEventListener('change', event => {
      const file = event.target.files && event.target.files[0];
      if (file) loadImageFromFile(file);
      event.target.value = '';
    });
    document.getElementById('undo-button').addEventListener('click', undo);
    document.getElementById('redo-button').addEventListener('click', redo);
    document.getElementById('save-draft').addEventListener('click', () => saveDraft(false));
    document.getElementById('duplicate-draft').addEventListener('click', () => saveDraft(true));
    els.draftSelect.addEventListener('change', () => { els.loadDraft.disabled = !els.draftSelect.value; });
    els.loadDraft.addEventListener('click', loadSelectedDraft);
    document.getElementById('download-png').addEventListener('click', () => downloadImage('png'));
    document.getElementById('download-jpg').addEventListener('click', () => downloadImage('jpg'));
    els.downloadCarousel.addEventListener('click', downloadCarouselZip);

    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('pointermove', onCanvasPointerMove);
    canvas.addEventListener('pointerup', onCanvasPointerUp);
    canvas.addEventListener('pointercancel', onCanvasPointerUp);
    canvas.addEventListener('keydown', event => {
      const amount = event.shiftKey ? 2 : .5;
      if (event.key === 'ArrowLeft') { event.preventDefault(); nudgeSelectedLayer(-amount, 0); }
      if (event.key === 'ArrowRight') { event.preventDefault(); nudgeSelectedLayer(amount, 0); }
      if (event.key === 'ArrowUp') { event.preventDefault(); nudgeSelectedLayer(0, -amount); }
      if (event.key === 'ArrowDown') { event.preventDefault(); nudgeSelectedLayer(0, amount); }
      if ((event.key === 'Backspace' || event.key === 'Delete') && getSelectedLayer()) { event.preventDefault(); deleteSelectedLayer(); }
    });
  }

  init();
  if (document.fonts?.ready) document.fonts.ready.then(renderCanvas);
})();
