const nav = document.querySelector('[data-site-nav]');
const desktop = nav.querySelector('.site-nav__desktop');
const mega = nav.querySelector('.site-nav__mega');
const desktopItems = [...desktop.querySelectorAll('[data-menu]')];
const desktopPanels = [...mega.querySelectorAll('[data-desktop-panel]')];
const mobileToggle = nav.querySelector('.site-nav__mobile-toggle');
const drawer = nav.querySelector('.site-nav__drawer');
const backdrop = nav.querySelector('.site-nav__backdrop');
const mobileToggles = [...drawer.querySelectorAll('.site-nav__accordion-toggle')];
const desktopLocale = desktop.querySelector('.site-nav__locale');
const mobileLocale = drawer.querySelector('.site-nav__locale');
const pageContent = [...document.querySelectorAll('main, .home-footer')];
const desktopViewport = matchMedia('(min-width: 1280px)');
let openDesktopItem = null;

function expanded(button) {
  return button.getAttribute('aria-expanded') === 'true';
}

function setExpanded(button, open) {
  button.setAttribute('aria-expanded', String(open));
  return document.getElementById(button.getAttribute('aria-controls'));
}

function setLocale(container, open) {
  const button = container.querySelector('.site-nav__locale-toggle');
  setExpanded(button, open).hidden = !open;
}

function setDesktopItem(item) {
  if (openDesktopItem === item) return;
  openDesktopItem = item;
  mega.toggleAttribute('data-open', Boolean(item));
  mega.inert = !item;
  desktopItems.forEach((candidate) => {
    const active = candidate === item;
    candidate.toggleAttribute('data-active', active);
    setExpanded(candidate.querySelector('button'), active);
  });
  if (!item) return;

  setLocale(desktopLocale, false);
  desktopPanels.forEach((panel) => { panel.hidden = panel.dataset.desktopPanel !== item.dataset.menu; });
  mega.querySelector('.site-nav__mega-scroll').scrollTop = 0;
}

function setAccordion(button, open) {
  const panel = setExpanded(button, open);
  panel.inert = !open;
  panel.toggleAttribute('data-open', open);
}

function setMobile(open) {
  setExpanded(mobileToggle, open).hidden = !open;
  mobileToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  backdrop.hidden = !open;
  pageContent.forEach((section) => { section.inert = open; });
  if (!open) {
    mobileToggles.forEach((button) => setAccordion(button, false));
    setLocale(mobileLocale, false);
    drawer.scrollTop = 0;
  }
}

desktopItems.forEach((item) => {
  const button = item.querySelector('button');
  item.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') setDesktopItem(item);
  });
  button.addEventListener('click', (event) => {
    if (event.pointerType === 'mouse') {
      setDesktopItem(item);
      return;
    }
    setDesktopItem(openDesktopItem === item ? null : item);
    if (openDesktopItem && event.detail === 0) mega.querySelector('[data-desktop-panel]:not([hidden]) a')?.focus();
  });
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setDesktopItem(item);
    mega.querySelector('[data-desktop-panel]:not([hidden]) a')?.focus();
  });
});

desktop.addEventListener('pointerleave', () => {
  if (!mega.contains(document.activeElement)) setDesktopItem(null);
});

desktop.addEventListener('focusout', (event) => {
  if (!desktop.contains(event.relatedTarget) && !desktop.matches(':hover')) setDesktopItem(null);
});

desktop.querySelector('.site-nav__actions').addEventListener('pointerenter', () => setDesktopItem(null));
desktop.querySelector('.site-nav__brand').addEventListener('pointerenter', () => setDesktopItem(null));

for (const container of [desktopLocale, mobileLocale]) {
  const button = container.querySelector('button');
  button.addEventListener('click', (event) => {
    const mouseInsideDesktop = container === desktopLocale && event.pointerType === 'mouse';
    setLocale(container, mouseInsideDesktop || !expanded(button));
    if (container === desktopLocale) setDesktopItem(null);
  });
}

desktopLocale.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'touch') {
    setDesktopItem(null);
    setLocale(desktopLocale, true);
  }
});
desktopLocale.addEventListener('pointerleave', () => {
  if (!desktopLocale.contains(document.activeElement)) setLocale(desktopLocale, false);
});
desktopLocale.addEventListener('focusout', (event) => {
  if (!desktopLocale.contains(event.relatedTarget) && !desktopLocale.matches(':hover')) setLocale(desktopLocale, false);
});

mobileToggle.addEventListener('click', () => setMobile(!expanded(mobileToggle)));
backdrop.addEventListener('click', () => {
  setMobile(false);
  mobileToggle.focus();
});
mobileToggles.forEach((button) => button.addEventListener('click', () => {
  const open = !expanded(button);
  mobileToggles.forEach((candidate) => setAccordion(candidate, candidate === button && open));
}));

document.addEventListener('pointerdown', (event) => {
  if (!desktopLocale.contains(event.target)) setLocale(desktopLocale, false);
  if (!nav.contains(event.target)) setDesktopItem(null);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const locale = desktopViewport.matches ? desktopLocale : mobileLocale;
  const localeToggle = locale.querySelector('button');
  if (expanded(localeToggle)) {
    setLocale(locale, false);
    localeToggle.focus();
  } else if (expanded(mobileToggle)) {
    setMobile(false);
    mobileToggle.focus();
  } else if (openDesktopItem) {
    const trigger = openDesktopItem.querySelector('button');
    setDesktopItem(null);
    trigger.focus();
  }
});

desktopViewport.addEventListener('change', () => {
  setMobile(false);
  setDesktopItem(null);
  setLocale(desktopLocale, false);
});
