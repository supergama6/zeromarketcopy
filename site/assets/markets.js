const markets = document.querySelector('[data-markets]');
const tablist = markets.querySelector('[role="tablist"]');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
let drag;
let suppressClick = false;

function selectTab(target, focus = false) {
  for (const tab of tabs) {
    const selected = tab === target;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
  if (focus) target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

tablist.addEventListener('click', (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (tab && !suppressClick) selectTab(tab);
});

tablist.addEventListener('keydown', (event) => {
  const index = tabs.indexOf(event.target);
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  let next;
  if (direction) next = (index + direction + tabs.length) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next === undefined) return;
  event.preventDefault();
  selectTab(tabs[next], true);
});

tablist.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  drag = { id: event.pointerId, left: tablist.scrollLeft, x: event.clientX };
  suppressClick = false;
});

tablist.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id || tablist.scrollWidth === tablist.clientWidth) return;
  const movement = event.clientX - drag.x;
  if (!suppressClick && Math.abs(movement) < 4) return;
  if (!suppressClick) tablist.setPointerCapture(drag.id);
  suppressClick = true;
  tablist.dataset.dragging = '';
  tablist.scrollLeft = drag.left - movement;
});

function releaseDrag() {
  drag = undefined;
  delete tablist.dataset.dragging;
  setTimeout(() => { suppressClick = false; });
}

document.addEventListener('pointerup', releaseDrag);
tablist.addEventListener('pointercancel', releaseDrag);
