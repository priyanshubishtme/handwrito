// OCR is lazy-loaded; images and recognized text stay in this browser.
const fileInput = document.querySelector('#ocr-file');
const languageInput = document.querySelector('#ocr-language');
const imagePreview = document.querySelector('#ocr-image-preview');
const output = document.querySelector('#ocr-output');
const handwritingPreview = document.querySelector('#ocr-preview');
const fontInput = document.querySelector('#ocr-font');
const copyButton = document.querySelector('#ocr-copy');
const status = document.querySelector('#ocr-status');
const progress = document.querySelector('#ocr-progress');
const confidence = document.querySelector('#ocr-confidence');
const retryButton = document.querySelector('#ocr-retry');
const openStudio = document.querySelector('#ocr-handwriting');
const ocrReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const maxFileSize = 20 * 1024 * 1024;
const maxImagePixels = 40_000_000;
const supportedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const supportedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
let ocrLibrary;
let imageUrl = '';
let currentFile = null;
let requestNumber = 0;
let outputRevision = 0;
const fontStyles = { neat: 'Caveat', everyday: 'Patrick Hand', indie: 'Indie Flower', dancing: 'Dancing Script', architects: 'Architects Daughter', gochi: 'Gochi Hand', handlee: 'Handlee', hurried: 'Reenie Beanie', shadows: 'Shadows Into Light', cursive: 'Homemade Apple', hindi: 'Kalam' };

function loadOcrLibrary() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (ocrLibrary) return ocrLibrary;

  ocrLibrary = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.onload = () => {
      if (window.Tesseract) resolve(window.Tesseract);
      else {
        ocrLibrary = null;
        script.remove();
        reject(new Error('Tesseract.js did not start. Choose the photo again to retry.'));
      }
    };
    script.onerror = () => {
      ocrLibrary = null;
      script.remove();
      reject(new Error('Could not load Tesseract.js. Check your internet connection or content blocker, then choose the photo again.'));
    };
    document.head.append(script);
  });
  return ocrLibrary;
}

function updateHandwriting(text) {
  handwritingPreview.replaceChildren();
  handwritingPreview.className = `handwriting ${fontInput.value}`;
  handwritingPreview.lang = fontInput.value === 'hindi' ? 'hi' : 'en';
  const content = text || 'Your editable words will appear here.';
  content.split(/(\s+)/).forEach(token => {
    if (/^\s+$/.test(token)) handwritingPreview.append(document.createTextNode(token));
    else {
      const word = document.createElement('span');
      word.className = 'paper-word';
      word.textContent = token;
      word.style.setProperty('--tilt', `${(Math.random() * 2 - 1).toFixed(1)}deg`);
      word.style.setProperty('--lift', `${(Math.random() * 3 - 1.5).toFixed(1)}px`);
      word.style.setProperty('--space', `${(Math.random() * 2 + .5).toFixed(1)}px`);
      if (ocrReducedMotion) {
        word.style.setProperty('--tilt', '0deg');
        word.style.setProperty('--lift', '0px');
      }
      handwritingPreview.append(word);
    }
  });
}

function syncOutputControls() {
  updateHandwriting(output.value);
  openStudio.disabled = !output.value.trim();
  copyButton.disabled = !output.value.trim();
}

function languageName(language) {
  if (language === 'hin') return 'Hindi';
  if (language === 'eng+hin') return 'English and Hindi';
  return 'English';
}

function validateAndPreviewImage(file) {
  if (!file || !file.size) {
    return Promise.reject(new Error('That file is empty. Choose a JPG, PNG, or WEBP photo.'));
  }
  if (file.size > maxFileSize) {
    return Promise.reject(new Error('This image is larger than 20 MB. Choose a smaller photo to process it in the browser.'));
  }

  const extension = file.name.split('.').pop().toLowerCase();
  if (!supportedTypes.includes(file.type.toLowerCase()) && !(file.type === '' && supportedExtensions.includes(extension))) {
    return Promise.reject(new Error('Choose a JPG, PNG, or WEBP image. Other file types are not supported.'));
  }

  let previewUrl;
  try {
    previewUrl = URL.createObjectURL(file);
  } catch (error) {
    return Promise.reject(new Error('This browser could not open the image. Try choosing it again.'));
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const pixelCount = image.naturalWidth * image.naturalHeight;
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(previewUrl);
        reject(new Error('The image has no readable dimensions. Choose another photo.'));
      } else if (pixelCount > maxImagePixels) {
        URL.revokeObjectURL(previewUrl);
        reject(new Error('This image is too large to process safely in the browser. Resize it and try again.'));
      } else {
        resolve(previewUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      reject(new Error('The image could not be opened. Choose a valid JPG, PNG, or WEBP photo.'));
    };
    image.src = previewUrl;
  });
}

function setImagePreview(file, nextUrl) {
  const previousUrl = imageUrl;
  imageUrl = nextUrl;
  imagePreview.alt = `Original image preview: ${file.name}`;
  imagePreview.src = nextUrl;
  imagePreview.hidden = false;
  // The preview uses the original image; only release the old URL after swapping it.
  if (previousUrl) URL.revokeObjectURL(previousUrl);
}

function updateProgress(message, language) {
  if (!message || !message.status) return;

  const phase = message.status.toLowerCase();
  const hasProgress = Number.isFinite(message.progress);
  const percent = hasProgress ? Math.round(Math.min(1, Math.max(0, message.progress)) * 100) : 0;
  if (hasProgress) progress.value = percent;
  else progress.removeAttribute('value');
  const progressText = hasProgress ? ` ${percent}%` : '';

  if (phase.includes('loading language')) {
    status.textContent = `Downloading ${languageName(language)} language data… This may take a moment.${progressText}`;
  } else if (phase.includes('loading tesseract core')) {
    status.textContent = `Preparing the OCR engine…${progressText}`;
  } else if (phase.includes('initializing')) {
    status.textContent = `Setting up the ${languageName(language)} reader…${progressText}`;
  } else if (phase.includes('recognizing text')) {
    status.textContent = `Reading the photo…${progressText}`;
  } else {
    status.textContent = `Preparing to read the photo…${progressText}`;
  }
}

// Large phone photos are reduced to a readable maximum edge before OCR; the visible preview stays original.
async function prepareOcrImage(file) {
  if (!window.createImageBitmap) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const longestEdge = Math.max(bitmap.width, bitmap.height);
    if (longestEdge <= 2400) { bitmap.close(); return file; }
    const scale = 2400 / longestEdge;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const smallerImage = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    return smallerImage || file;
  } catch (error) {
    return file;
  }
}

function showConfidence(value) {
  const caveat = 'This is a rough signal, not an accuracy guarantee; review and correct the text, especially handwriting.';
  if (Number.isFinite(value) && value >= 0) {
    confidence.textContent = `Tesseract confidence estimate: ${Math.round(value)}/100. ${caveat}`;
  } else {
    confidence.textContent = `Tesseract did not provide a confidence estimate. ${caveat}`;
  }
  confidence.hidden = false;
}

function readableOcrError(error) {
  const message = error && error.message ? error.message : '';
  if (message.startsWith('Could not load Tesseract.js') || message.startsWith('Tesseract.js did not start')) return message;
  const detail = message ? ` Details: ${message}` : '';
  return `Could not read this photo. If this is the first run, allow the Tesseract language download, then retry with a clear, smaller photo.${detail}`;
}

async function recognizeImage(file, thisRequest, revisionAtStart) {
  retryButton.hidden = true;
  confidence.hidden = true;
  progress.removeAttribute('value');
  progress.hidden = false;
  status.textContent = 'Loading the in-browser OCR engine… The first run needs an internet connection for Tesseract.';

  try {
    const tesseract = await loadOcrLibrary();
    if (thisRequest !== requestNumber) return;

    const language = languageInput.value;
    status.textContent = 'Preparing a readable copy in this browser…';
    const ocrImage = await prepareOcrImage(file);
    if (thisRequest !== requestNumber) return;
    const result = await tesseract.recognize(ocrImage, language, {
      logger: message => {
        if (thisRequest === requestNumber) updateProgress(message, language);
      }
    });
    if (thisRequest !== requestNumber) return;

    progress.hidden = true;
    progress.value = 0;
    const recognizedText = (result.data.text || '').trim();
    if (!recognizedText) {
      status.textContent = 'No text was recognized. Try a sharper, better-lit photo or another language. Any existing text has been kept.';
      retryButton.hidden = false;
      return;
    }

    if (revisionAtStart !== outputRevision) {
      status.textContent = 'The photo was read, but your edits made while it was processing were kept. Choose the photo again to replace them.';
      return;
    }

    output.value = recognizedText;
    outputRevision += 1;
    syncOutputControls();
    showConfidence(result.data.confidence);
    status.textContent = 'Reading complete. Review and edit the recognized text; clear printed text works best, and handwriting may be misread.';
  } catch (error) {
    if (thisRequest !== requestNumber) return;
    progress.hidden = true;
    progress.value = 0;
    status.textContent = `${readableOcrError(error)} Your current text has been kept.`;
    retryButton.hidden = !currentFile;
  }
}

async function handleFile(file) {
  const thisRequest = ++requestNumber;
  const revisionAtStart = outputRevision;
  currentFile = null;
  retryButton.hidden = true;
  progress.hidden = true;
  status.textContent = 'Checking that this is a readable image…';

  try {
    const nextUrl = await validateAndPreviewImage(file);
    if (thisRequest !== requestNumber) {
      URL.revokeObjectURL(nextUrl);
      return;
    }

    currentFile = file;
    setImagePreview(file, nextUrl);
    await recognizeImage(file, thisRequest, revisionAtStart);
  } catch (error) {
    if (thisRequest !== requestNumber) return;
    status.textContent = `${error.message} Your existing text and image preview are unchanged.`;
  }
}

fileInput.addEventListener('click', () => {
  // Clearing before opening lets the same photo be selected again for a fresh run.
  fileInput.value = '';
});

fileInput.addEventListener('change', event => {
  const file = event.target.files[0];
  if (file) handleFile(file);
});

languageInput.addEventListener('change', () => {
  if (currentFile) {
    const thisRequest = ++requestNumber;
    recognizeImage(currentFile, thisRequest, outputRevision);
  } else {
    status.textContent = `${languageName(languageInput.value)} selected. Choose a photo to read it. Any existing text has been kept.`;
  }
});

retryButton.addEventListener('click', () => {
  if (!currentFile) return;
  const thisRequest = ++requestNumber;
  recognizeImage(currentFile, thisRequest, outputRevision);
});

output.addEventListener('input', () => {
  outputRevision += 1;
  syncOutputControls();
});
fontInput.addEventListener('change', () => updateHandwriting(output.value));
copyButton.addEventListener('click', async () => {
  if (!output.value.trim()) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(output.value);
    else {
      output.focus();
      output.select();
      if (!document.execCommand('copy')) throw new Error('Copy was blocked by the browser.');
    }
    status.textContent = 'Text copied. It was copied locally by your browser.';
  } catch (error) {
    output.focus();
    output.select();
    status.textContent = 'Select the highlighted words and copy them with your keyboard.';
  }
});

openStudio.addEventListener('click', () => {
  const words = output.value.trim();
  if (!words) return;
  try {
    sessionStorage.setItem('inkback-studio-draft', words);
  } catch (error) {
    status.textContent = 'Could not pass the words to the studio in this browser. Check browser storage settings and try again.';
    return;
  }
  window.location.href = 'studio.html';
});

window.addEventListener('pagehide', () => {
  if (imageUrl) URL.revokeObjectURL(imageUrl);
});
