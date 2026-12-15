if (/Mac|iPhone|iPad|iPod/.test(navigator.platform)) {
  document.documentElement.classList.add('apple-platform');
}

const rail = document.querySelector('#screenshot-rail');
const controls = document.querySelector('.gallery-controls');
const [previous, next] = controls.querySelectorAll('button');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateGalleryControls() {
  const remaining = rail.scrollWidth - rail.clientWidth - rail.scrollLeft;
  previous.disabled = rail.scrollLeft < 2;
  next.disabled = remaining < 2;
}

controls.addEventListener('click', (event) => {
  const step = Number(event.target.dataset.step);
  if (!step) return;
  const [first, second] = rail.children;
  const cardWidth = second.offsetLeft - first.offsetLeft;
  rail.scrollBy({
    left: step * cardWidth,
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
});

rail.addEventListener('scroll', updateGalleryControls, { passive: true });
new ResizeObserver(updateGalleryControls).observe(rail);
controls.hidden = false;
updateGalleryControls();
