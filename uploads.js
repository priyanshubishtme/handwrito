// Shared, optional drag-and-drop enhancement; native file pickers still work normally.
const dropZones = [...document.querySelectorAll('[data-drop-target]')];
const acceptedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const acceptedImageExtensions = new Set(['jpg', 'jpeg', 'png', 'webp']);

function showDropMessage(zone, message) {
  const status = document.getElementById(zone.dataset.dropStatus);
  if (status) status.textContent = message;
}

function setDroppedFile(input, file) {
  if (typeof DataTransfer === 'undefined') throw new Error('Drag-and-drop is not supported by this browser. Use the choose-photo button instead.');
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

dropZones.forEach(zone => {
  const input = document.getElementById(zone.dataset.dropTarget);
  if (!input) return;

  input.addEventListener('click', () => { input.value = ''; });
  zone.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    zone.click();
  });
  zone.addEventListener('dragenter', event => {
    event.preventDefault();
    zone.classList.add('is-dragging');
  });
  zone.addEventListener('dragover', event => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    zone.classList.add('is-dragging');
  });
  zone.addEventListener('dragleave', event => {
    if (event.relatedTarget && zone.contains(event.relatedTarget)) return;
    zone.classList.remove('is-dragging');
  });
  zone.addEventListener('drop', event => {
    event.preventDefault();
    zone.classList.remove('is-dragging');
    const file = event.dataTransfer.files[0];
    if (!file) return;
    const extension = file.name.split('.').pop().toLowerCase();
    if (!acceptedImageTypes.has(file.type.toLowerCase()) && !(file.type === '' && acceptedImageExtensions.has(extension))) {
      showDropMessage(zone, 'Choose a JPG, PNG, or WEBP image. Other file types are not supported.');
      return;
    }
    try {
      setDroppedFile(input, file);
    } catch (error) {
      showDropMessage(zone, error.message);
    }
  });
});

document.addEventListener('dragover', event => event.preventDefault());
document.addEventListener('drop', event => {
  if (!event.target.closest('[data-drop-target]')) event.preventDefault();
});
