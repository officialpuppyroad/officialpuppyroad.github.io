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

function moveGallery(step) {
  const [first, second] = rail.children;
  const cardWidth = second.offsetLeft - first.offsetLeft;
  rail.scrollBy({
    left: step * cardWidth,
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
}

const mobileGallery = window.matchMedia('(max-width: 700px)');
const autoplayButton = document.querySelector('.gallery-autoplay');
const autoplayDelay = 5000;
const interactionDelay = 7500;
const visibleGalleryThreshold = .1;
let galleryVisible = false;
let autoplayOverride;
let autoplayTimer;

function autoplayEnabled() {
  return autoplayOverride ?? !reducedMotion.matches;
}

function scheduleAutoplay(delay = autoplayDelay) {
  window.clearTimeout(autoplayTimer);
  if (!mobileGallery.matches || !autoplayEnabled() || !galleryVisible || document.hidden) {
    return;
  }

  autoplayTimer = window.setTimeout(() => {
    if (next.disabled) {
      rail.scrollTo({ left: 0, behavior: 'instant' });
    } else {
      moveGallery(1);
    }
    scheduleAutoplay();
  }, delay);
}

function updateAutoplayAvailability() {
  autoplayButton.hidden = !mobileGallery.matches;
  autoplayButton.textContent = autoplayEnabled() ? 'Pause slideshow' : 'Play slideshow';
  scheduleAutoplay();
}

controls.addEventListener('click', (event) => {
  const step = Number(event.target.dataset.step);
  if (!step) return;
  moveGallery(step);
  scheduleAutoplay(interactionDelay);
});

autoplayButton.addEventListener('click', () => {
  autoplayOverride = !autoplayEnabled();
  updateAutoplayAvailability();
});

rail.addEventListener('pointerdown', () => scheduleAutoplay(interactionDelay), { passive: true });
rail.addEventListener('keydown', () => scheduleAutoplay(interactionDelay));
mobileGallery.addEventListener('change', updateAutoplayAvailability);
reducedMotion.addEventListener('change', updateAutoplayAvailability);
document.addEventListener('visibilitychange', () => scheduleAutoplay());

new IntersectionObserver(([entry]) => {
  galleryVisible = entry.intersectionRatio >= visibleGalleryThreshold;
  scheduleAutoplay();
}, { threshold: visibleGalleryThreshold }).observe(rail);
updateAutoplayAvailability();

rail.addEventListener('scroll', updateGalleryControls, { passive: true });
new ResizeObserver(updateGalleryControls).observe(rail);
controls.hidden = false;
updateGalleryControls();
