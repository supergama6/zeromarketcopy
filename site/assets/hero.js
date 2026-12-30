const carousel = document.querySelector('[data-carousel]');
const slides = [...carousel.querySelectorAll('[data-slide]')];
const controls = [...carousel.querySelectorAll('[data-select-slide]')];
const backgrounds = carousel.querySelector('.hero__backgrounds');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let activeIndex = 0;
let rotation;
let fade;

function showSlide(index) {
  activeIndex = index;
  for (const button of controls) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.selectSlide) === index));
  }
  for (const slide of slides) {
    const active = Number(slide.dataset.slide) === index;
    slide.classList.toggle(`${slide.classList[0]}--current`, active);
    if (slide.hasAttribute('aria-hidden')) slide.setAttribute('aria-hidden', String(!active));
  }
}

function rotateTo(index) {
  clearTimeout(fade);
  if (motion.matches) {
    backgrounds.removeAttribute('data-fading');
    showSlide(index);
    return;
  }
  backgrounds.setAttribute('data-fading', '');
  fade = setTimeout(() => {
    showSlide(index);
    backgrounds.removeAttribute('data-fading');
  }, 200);
}

function scheduleRotation() {
  clearTimeout(rotation);
  if (motion.matches || document.hidden || carousel.matches(':focus-within, :hover')) return;
  rotation = setTimeout(() => {
    rotateTo((activeIndex + 1) % controls.length);
    scheduleRotation();
  }, 3000);
}

controls.forEach((button, index) => {
  button.addEventListener('click', () => {
    rotateTo(index);
    scheduleRotation();
  });
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = (index + direction + controls.length) % controls.length;
    rotateTo(next);
    controls[next].focus();
  });
});

for (const event of ['pointerenter', 'pointerleave', 'focusin']) carousel.addEventListener(event, scheduleRotation);
carousel.addEventListener('focusout', () => queueMicrotask(scheduleRotation));
document.addEventListener('visibilitychange', scheduleRotation);
motion.addEventListener('change', scheduleRotation);
scheduleRotation();
