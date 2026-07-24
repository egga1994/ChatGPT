const imageInput = document.querySelector('#image-input');
const image = document.querySelector('#image');
const canvas = document.querySelector('#canvas');
const emptyState = document.querySelector('#empty-state');
const imageName = document.querySelector('#image-name');
const zoomLevel = document.querySelector('#zoom-level');

let scale = 1;
let offset = { x: 0, y: 0 };
let dragStart = null;
let objectUrl = null;

function render() {
  image.style.transform = `translate(${offset.x}px, ${offset.y}px) scale(${scale})`;
  zoomLevel.value = `${Math.round(scale * 100)}%`;
}

function resetView() { scale = 1; offset = { x: 0, y: 0 }; render(); }

function fitImage() {
  if (image.hidden) return;
  const padding = 32;
  scale = Math.min(1, (canvas.clientWidth - padding) / image.naturalWidth, (canvas.clientHeight - padding) / image.naturalHeight);
  offset = { x: 0, y: 0 };
  render();
}

function setImage(file) {
  if (!file || !file.type.startsWith('image/')) return;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  image.src = objectUrl;
  imageName.textContent = file.name;
  image.hidden = false;
  emptyState.hidden = true;
  image.onload = fitImage;
}

function zoom(multiplier, anchor) {
  if (image.hidden) return;
  const nextScale = Math.min(8, Math.max(0.1, scale * multiplier));
  if (anchor) {
    const rect = canvas.getBoundingClientRect();
    const x = anchor.clientX - rect.left - rect.width / 2;
    const y = anchor.clientY - rect.top - rect.height / 2;
    offset.x = x - (x - offset.x) * (nextScale / scale);
    offset.y = y - (y - offset.y) * (nextScale / scale);
  }
  scale = nextScale;
  render();
}

imageInput.addEventListener('change', () => setImage(imageInput.files[0]));
document.querySelector('#zoom-in').addEventListener('click', () => zoom(1.2));
document.querySelector('#zoom-out').addEventListener('click', () => zoom(1 / 1.2));
document.querySelector('#fit-image').addEventListener('click', fitImage);
document.querySelector('#reset-view').addEventListener('click', resetView);

canvas.addEventListener('wheel', (event) => { event.preventDefault(); zoom(event.deltaY < 0 ? 1.1 : 1 / 1.1, event); }, { passive: false });
canvas.addEventListener('pointerdown', (event) => {
  if (image.hidden) return;
  dragStart = { x: event.clientX - offset.x, y: event.clientY - offset.y };
  canvas.setPointerCapture(event.pointerId);
  canvas.style.cursor = 'grabbing';
});
canvas.addEventListener('pointermove', (event) => {
  if (!dragStart) return;
  offset = { x: event.clientX - dragStart.x, y: event.clientY - dragStart.y };
  render();
});
canvas.addEventListener('pointerup', () => { dragStart = null; canvas.style.cursor = ''; });
canvas.addEventListener('keydown', (event) => {
  if (event.key === '0') fitImage();
  if (event.key.toLowerCase() === 'r') resetView();
  if (event.key === '+' || event.key === '=') zoom(1.2);
  if (event.key === '-') zoom(1 / 1.2);
});
['dragenter', 'dragover'].forEach((type) => canvas.addEventListener(type, (event) => { event.preventDefault(); canvas.classList.add('drag-over'); }));
['dragleave', 'drop'].forEach((type) => canvas.addEventListener(type, (event) => { event.preventDefault(); canvas.classList.remove('drag-over'); }));
canvas.addEventListener('drop', (event) => setImage(event.dataTransfer.files[0]));
window.addEventListener('resize', fitImage);
