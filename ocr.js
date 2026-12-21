// OCR is lazy-loaded; the selected photo itself is recognized in this browser.
const fileInput = document.querySelector('#ocr-file');
const imagePreview = document.querySelector('#ocr-image-preview');
const output = document.querySelector('#ocr-output');
const handwritingPreview = document.querySelector('#ocr-preview');
const status = document.querySelector('#ocr-status');
const openStudio = document.querySelector('#ocr-handwriting');
let ocrLibrary;
let imageUrl = '';
let requestNumber = 0;

function loadOcrLibrary() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (ocrLibrary) return ocrLibrary;
  ocrLibrary = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.onload = () => {
      if (window.Tesseract) resolve(window.Tesseract);
      else { ocrLibrary = null; reject(new Error('OCR did not start. Try again.')); }
    };
    script.onerror = () => {
      ocrLibrary = null;
      reject(new Error('Could not load OCR. Check your internet connection and try again.'));
    };
    document.head.append(script);
  });
  return ocrLibrary;
}
function updateHandwriting(text) {
  handwritingPreview.replaceChildren();
  const content = text || 'Your editable words will appear here.';
  content.split(/(\s+)/).forEach(token => {
    if (/^\s+$/.test(token)) handwritingPreview.append(document.createTextNode(token));
    else {
      const word = document.createElement('span');
      word.textContent = token;
      handwritingPreview.append(word);
    }
  });
}

fileInput.addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  const thisRequest = ++requestNumber;
  if (imageUrl) URL.revokeObjectURL(imageUrl);
  imageUrl = URL.createObjectURL(file);
  imagePreview.src = imageUrl;
  imagePreview.hidden = false;
  status.textContent = 'Getting the in-browser reader ready…';
  openStudio.disabled = true;
  try {
    const tesseract = await loadOcrLibrary();
    const result = await tesseract.recognize(file, 'eng', { logger: message => {
      if (thisRequest === requestNumber && message.status === 'recognizing text') {
        status.textContent = `Reading your photo… ${Math.round(message.progress * 100)}%`;
      }
    } });
    if (thisRequest !== requestNumber) return;
    output.value = result.data.text.trim();
    updateHandwriting(output.value);
    openStudio.disabled = !output.value;
    status.textContent = output.value ? 'Done. Check the extracted text and fix any mistakes.' : 'No clear text found. Try a brighter, sharper photo.';
  } catch (error) {
    if (thisRequest === requestNumber) {
      openStudio.disabled = !output.value.trim();
      status.textContent = error.message || 'Could not read that photo. Try a clearer image.';
    }
  }
});
output.addEventListener('input', () => {
  updateHandwriting(output.value);
  openStudio.disabled = !output.value.trim();
});
openStudio.addEventListener('click', () => {
  const words = output.value.trim();
  if (!words) return;
  try { sessionStorage.setItem('inkback-studio-draft', words); }
  catch (error) { status.textContent = 'Could not pass the words to the studio in this browser.'; return; }
  window.location.href = 'studio.html';
});
