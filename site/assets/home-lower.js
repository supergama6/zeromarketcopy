const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const track of document.querySelectorAll('[data-lower-track]')) {
  const carousel = track.closest('[data-lower-carousel]');
  const slides = [...track.querySelectorAll('[data-lower-slide]')];
  const dots = carousel ? [...carousel.querySelectorAll('[data-slide-index]')] : [];
  const arrows = carousel ? [...carousel.querySelectorAll('[data-slide-step]')] : [];
  const initialSlide = Number(carousel?.dataset.initialSlide ?? 0);
  let active = initialSlide;
  let target;
  let drag;
  let blockClick = false;

  const overflow = () => track.scrollWidth - track.clientWidth;
  const slideStart = (index) => slides[index].offsetLeft - slides[0].offsetLeft;

  function updateControls(index) {
    active = index;
    for (const dot of dots) dot.setAttribute('aria-pressed', String(Number(dot.dataset.slideIndex) === active));
    for (const arrow of arrows) {
      const next = active + Number(arrow.dataset.slideStep);
      arrow.disabled = overflow() <= 1 || next < 0 || next >= slides.length;
    }
  }

  function toSlide(index, instant = false) {
    const bounded = Math.max(0, Math.min(index, slides.length - 1));
    target = Math.min(slideStart(bounded), overflow());
    if (overflow() > 1) track.scrollTo({ left: target, behavior: instant || reducedMotion.matches ? 'instant' : 'smooth' });
    updateControls(bounded);
  }

  function updateFromScroll() {
    if (target !== undefined || overflow() <= 1) return;
    const position = track.scrollLeft;
    if (Math.abs(position - overflow()) < 2) {
      updateControls(slides.length - 1);
      return;
    }
    const nearest = slides.reduce((previous, _, index) => (
      Math.abs(slideStart(index) - position) < Math.abs(slideStart(previous) - position) ? index : previous
    ), 0);
    updateControls(nearest);
  }

  dots.forEach((button) => button.addEventListener('click', () => toSlide(Number(button.dataset.slideIndex))));
  arrows.forEach((button) => button.addEventListener('click', () => toSlide(active + Number(button.dataset.slideStep))));
  track.addEventListener('scroll', updateFromScroll, { passive: true });
  track.addEventListener('scrollend', () => { target = undefined; });
  track.addEventListener('wheel', () => { target = undefined; }, { passive: true });

  track.addEventListener('keydown', (event) => {
    if (event.target !== track) return;
    const index = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (index === undefined || overflow() <= 1) return;
    event.preventDefault();
    toSlide(index);
  });

  track.addEventListener('pointerdown', (event) => {
    target = undefined;
    if (event.pointerType !== 'mouse' || event.button !== 0 || overflow() <= 1) return;
    blockClick = false;
    drag = { id: event.pointerId, x: event.clientX, scrollLeft: track.scrollLeft };
  });

  track.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!blockClick && Math.abs(delta) < 6) return;
    if (!blockClick) {
      blockClick = true;
      track.setPointerCapture(drag.id);
      track.dataset.dragging = '';
    }
    track.scrollLeft = drag.scrollLeft - delta;
  });

  function release(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    delete track.dataset.dragging;
    if (blockClick) setTimeout(() => { blockClick = false; }, 0);
  }

  track.addEventListener('dragstart', (event) => { if (drag) event.preventDefault(); });
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  track.addEventListener('click', (event) => {
    if (!blockClick) return;
    event.preventDefault();
    event.stopPropagation();
  }, { capture: true });

  new ResizeObserver(() => toSlide(active, true)).observe(track);
  toSlide(initialSlide, true);
}
