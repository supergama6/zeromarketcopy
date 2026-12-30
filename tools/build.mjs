import { readFile, writeFile } from 'node:fs/promises';
import { lowerHome, homeFooter } from './home-lower.mjs';

const origin = 'https://www.zeromarkets.com';
const pathsFile = new URL('../site/assets/public-paths.json', import.meta.url);
const publicPaths = new Set(JSON.parse(await readFile(pathsFile, 'utf8').catch((error) => {
  if (error.code !== 'ENOENT') throw error;
  return '["/"]';
})));
const signIn = 'https://trader.zeromarkets.com/sessions/signin';
const signUp = 'https://trader.zeromarkets.com/sessions/signup';
const markets = '/trading/';
const platforms = '/platforms/';
const tools = '/tools/';
const pricing = '/pricing/';
const accounts = '/accounts/';
const support = '/support/';
const about = '/about-us/';
const groupedLinks = (prefix, entries) => entries.map(([label, slug]) => [label, `${prefix}${slug}/`]);
const supportLinks = groupedLinks(support, [['FAQ', 'faq'], ['Contact Us', 'contact-us'], ['Live Support', 'live-support']]);
const tutorials = ['Video Tutorials', '/education/video-tutorials/'];
const transfer = ['Transfer to ZERO Markets', signIn];
const menus = [
  { name: 'Trading', id: 'trading', path: markets, heading: 'CFDs', groups: [{ links: groupedLinks(markets, [
    ['Forex', 'forex'], ['Commodities', 'commodities'], ['Metals', 'metals'], ['Indices', 'indices'],
    ['Shares', 'shares'], ['Cryptocurrencies', 'crypto'], ['ETFs', 'etfs'],
  ]) }] },
  { name: 'Platforms & Tools', id: 'platforms', path: platforms, heading: 'CFDs', groups: [
    { caption: 'Platforms', links: groupedLinks(platforms, [['ZERO App', 'zero-app'], ['TradingView', 'trading-view'], ['MetaTrader 5', 'metatrader-5'], ['MetaTrader 4', 'metatrader-4'], ['BlackArrow', 'blackarrow']]) },
    { caption: 'Trading Tools', links: groupedLinks(tools, [['Autochartist', 'autochartist'], ['Economic Calendar', 'economic-calendar'], ['Forex VPS', 'forex-vps'], ['Pip Calculator', 'pip-calculator']]) },
    { caption: 'Copy & Social Trading', links: groupedLinks(tools, [['Copy Trading', 'copy-trading'], ['Social Trading', 'social-trading'], ['PAMM', 'pamm']]) },
  ] },
  { name: 'Pricing', id: 'pricing', path: pricing, heading: 'CFDs', groups: [{ links: groupedLinks(pricing, [['Spreads', 'spreads'], ['Swap Rates', 'swap-rates'], ['Trading Hours', 'trading-hours']]) }] },
  { name: 'Accounts', id: 'accounts', path: accounts, heading: 'CFDs', groups: [
    { caption: 'Account Types', links: groupedLinks(accounts, [['Standard Account', 'standard-account'], ['Super Zero Account', 'super-zero-account'], ['Islamic Account', 'islamic-account']]) },
    { caption: 'Manage Account', links: groupedLinks(accounts, [['Deposit Funds', 'deposit-funds'], ['Withdraw Funds', 'withdrawal-funds']]) },
  ] },
  { name: 'Support', id: 'support', path: support, groups: [
    { caption: 'Help Centre', links: supportLinks }, { caption: 'Education', links: [tutorials] },
  ], mobileGroups: [{ links: [...supportLinks, tutorials, transfer] }], promotion: transfer },
  { name: 'About', id: 'about', path: about, heading: 'Company', mobileHeading: '', groups: [{ links: groupedLinks(about, [
    ['Why ZERO Markets', 'why-zero-markets'], ['Partners', 'partner'], ['Regulation & Client Funds', 'regulation-client-funds'], ['Legal Documents', 'legal-documents'],
  ]) }] },
];

const slides = [
  { title: 'Trade Forex and CFDs Across Global Markets', body: 'Access forex, commodities, metals, indices, shares, crypto and ETFs, with spreads from 0.0 pips', footnote: true },
  { title: 'Regulation and Client Funds', body: 'Learn about our regulatory framework, operating entities and client fund arrangements to make informed trading decisions.' },
  { title: 'Flexible Funding Options', body: 'Fund and withdraw using secure global and local payment methods' },
  { title: 'Trade on Your Preferred Platform', body: 'Choose from the ZERO Markets App, TradingView, MT5, MT4 and BlackArrow across desktop, web and mobile.' },
];

const chevron = icon('M11.625 14.913a.9.9 0 0 1-.325-.213l-4.6-4.6a.95.95 0 0 1-.275-.7q0-.425.275-.7a.95.95 0 0 1 .7-.275q.425 0 .7.275l3.9 3.9 3.9-3.9a.95.95 0 0 1 .7-.275q.425 0 .7.275a.95.95 0 0 1 .275.7.95.95 0 0 1-.275.7l-4.6 4.6q-.15.15-.325.213a1.1 1.1 0 0 1-.375.062q-.2 0-.375-.062', 'site-nav__chevron');
const hamburger = icon('M4.25 7a.73.73 0 0 1-.534-.216.73.73 0 0 1-.216-.534q0-.32.216-.535A.73.73 0 0 1 4.25 5.5h15.5q.318 0 .534.216a.73.73 0 0 1 .216.534q0 .32-.216.535A.73.73 0 0 1 19.75 7zm0 11.5a.73.73 0 0 1-.534-.216.73.73 0 0 1-.216-.534q0-.32.216-.535A.73.73 0 0 1 4.25 17h15.5q.318 0 .534.216a.73.73 0 0 1 .216.534q0 .32-.216.535a.73.73 0 0 1-.534.215zm0-5.75a.73.73 0 0 1-.534-.216A.73.73 0 0 1 3.5 12q0-.32.216-.534a.73.73 0 0 1 .534-.216h15.5q.318 0 .534.216A.73.73 0 0 1 20.5 12q0 .32-.216.534a.73.73 0 0 1-.534.216z', 'site-nav__hamburger');
const close = icon('m12 13.054-5.073 5.074a.73.73 0 0 1-.522.212.7.7 0 0 1-.532-.212.72.72 0 0 1-.217-.527q0-.31.217-.527L10.946 12 5.873 6.929a.73.73 0 0 1-.213-.523.7.7 0 0 1 .213-.532.72.72 0 0 1 .527-.217q.31 0 .527.218L12 10.947l5.073-5.073a.73.73 0 0 1 .522-.213.7.7 0 0 1 .532.213q.217.217.217.527a.72.72 0 0 1-.217.527L13.054 12l5.073 5.073q.207.207.212.522a.7.7 0 0 1-.212.532.72.72 0 0 1-.527.217.72.72 0 0 1-.527-.217z', 'site-nav__close');

function icon(d, className) {
  return `<svg class="${className}" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" d="${d}"/></svg>`;
}

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

function destination(href) {
  return publicPaths.has(href) || !href.startsWith('/') ? href : origin + href;
}

function link([label, href], className) {
  const external = href.startsWith('https://trader.');
  return `<a class="${className}" href="${escape(destination(href))}"${external ? ' target="_blank" rel="noopener"' : ''}>${escape(label)}</a>`;
}

function brand(width, height) {
  return `<a class="site-nav__brand" href="/" aria-label="ZERO Markets home"><img src="/assets/images/zeromarkets.svg" alt="zeromarkets" width="${width}" height="${height}"></a>`;
}

function accountActions() {
  return `${link(['Log in', signIn], 'site-button site-button--login')}
          ${link(['Open account', signUp], 'site-button site-button--green')}`;
}

function groupMarkup({ caption, links }) {
  return `<div class="site-nav__column">${caption ? `<p class="site-nav__subheading">${escape(caption)}</p>` : ''}
    <ul class="site-nav__links">
      ${links.map((item) => `<li>${link(item, 'site-nav__sub-link')}</li>`).join('\n      ')}
    </ul>
  </div>`;
}

function menuContent(menu, mobile) {
  const heading = mobile ? (menu.mobileHeading ?? menu.heading) : menu.heading;
  const groups = mobile ? (menu.mobileGroups ?? menu.groups) : menu.groups;
  return `${heading ? `<p class="site-nav__heading">${escape(heading)}</p>` : ''}
    <div class="site-nav__columns${menu.id === 'support' ? ' site-nav__columns--support' : ''}">
      ${groups.map(groupMarkup).join('\n      ')}
      ${!mobile && menu.promotion ? `<div class="site-nav__promotion"><img src="/assets/images/header-support-bg.webp" alt="" width="413" height="172">${link(menu.promotion, 'site-button site-button--light')}</div>` : ''}
    </div>`;
}

function locale(desktop) {
  const id = desktop ? 'desktop-languages' : 'mobile-languages';
  const english = '<img src="/assets/images/united-states.svg" alt="" width="24" height="24">';
  const korean = '<img src="/assets/images/south-korea.svg" alt="" width="24" height="24">';
  return `<div class="site-nav__locale">
    <button class="site-nav__locale-toggle" type="button" aria-label="Language" aria-expanded="false" aria-controls="${id}"><span>${desktop ? 'EN' : 'English'}</span>${chevron}</button>
    <div class="site-nav__locale-panel" id="${id}" hidden>
      <div class="site-nav__languages">
        ${desktop ? `<a class="site-nav__language" href="/" lang="en" aria-current="true">${english}<span>English</span></a>` : ''}
        <a class="site-nav__language" href="${destination('/ko/')}" lang="ko" hreflang="ko">${korean}<span>한국어</span></a>
      </div>
    </div>
  </div>`;
}

function navigation() {
  return `<header class="site-nav" data-site-nav>
    <div class="site-nav__backdrop" hidden></div>
    <div class="site-nav__desktop">
      <div class="site-nav__mega" id="desktop-flyout" inert>
        <div class="site-nav__clip">
          <div class="site-nav__mega-scroll">
            ${menus.map((menu) => `<div data-desktop-panel="${menu.id}" hidden>${menuContent(menu, false)}</div>`).join('\n            ')}
          </div>
        </div>
      </div>
      <div class="site-nav__bar">
        ${brand(132, 30)}
        <nav aria-label="Main navigation" class="site-nav__primary">
          ${menus.map((menu) => `<div class="site-nav__item" data-menu="${menu.id}">
            ${link([menu.name, menu.path], 'site-nav__primary-link')}
            <button class="site-nav__desktop-toggle" type="button" aria-label="${escape(menu.name)} submenu" aria-controls="desktop-flyout" aria-expanded="false">${chevron}</button>
          </div>`).join('\n          ')}
        </nav>
        <div class="site-nav__actions">
          ${accountActions()}
          ${locale(true)}
        </div>
      </div>
    </div>
    <div class="site-nav__mobile">
      <div class="site-nav__bar">
        ${brand(88, 20)}
        <button class="site-nav__mobile-toggle" type="button" aria-label="Open menu" aria-controls="mobile-navigation" aria-expanded="false">${hamburger}${close}</button>
      </div>
      <nav id="mobile-navigation" class="site-nav__drawer" aria-label="Main navigation" hidden>
        <div class="site-nav__accordion">
          ${menus.map((menu) => `<div class="site-nav__accordion-item">
            <div class="site-nav__accordion-row">
              ${link([menu.name, menu.path], 'site-nav__primary-link')}
              <button class="site-nav__accordion-toggle" type="button" aria-label="${escape(menu.name)}" aria-controls="mobile-${menu.id}" aria-expanded="false">${chevron}</button>
            </div>
            <div class="site-nav__collapse" id="mobile-${menu.id}" inert><div class="site-nav__clip"><div class="site-nav__accordion-content">${menuContent(menu, true)}</div></div></div>
          </div>`).join('\n          ')}
        </div>
        <div class="site-nav__mobile-actions">
          ${locale(false)}
          ${accountActions()}
        </div>
      </nav>
    </div>
  </header>`;
}

function hero() {
  return `<section class="hero" aria-label="Featured at ZERO Markets" data-carousel>
    <div class="hero__backgrounds" aria-hidden="true">
      ${slides.map((_, index) => `<picture class="hero__background${index ? '' : ' hero__background--current'}" data-slide="${index}">
        <img src="/assets/hero/homepage-banner-${index + 1}-1920.webp" srcset="/assets/hero/homepage-banner-${index + 1}-640.webp 640w, /assets/hero/homepage-banner-${index + 1}-1080.webp 1080w, /assets/hero/homepage-banner-${index + 1}-1920.webp 1920w" sizes="100vw" alt=""${index ? '' : ' fetchpriority="high"'}>
      </picture>`).join('\n      ')}
    </div>
    <div class="hero__content">
      <div class="hero__titles">
        ${slides.map(({ title }, index) => `<${index ? 'h2' : 'h1'} class="hero__title${index ? '' : ' hero__title--current'}" data-slide="${index}" aria-hidden="${Boolean(index)}">${escape(title)}</${index ? 'h2' : 'h1'}>`).join('\n        ')}
      </div>
      <div class="hero__details">
        <div class="hero__descriptions">
          ${slides.map(({ body, footnote }, index) => `<p class="hero__description${index ? '' : ' hero__description--current'}" data-slide="${index}" aria-hidden="${Boolean(index)}">${escape(body)}${footnote ? '<sup><a href="#home-footnote-1">1</a></sup>' : ''}</p>`).join('\n          ')}
        </div>
        <div class="hero__actions">
          ${link(['Open account', signUp], 'site-button site-button--green')}
          ${link(['Get a free demo', signIn], 'site-button site-button--demo')}
        </div>
      </div>
    </div>
    <div class="hero__controls" role="group" aria-label="Select a featured slide">
      ${slides.map(({ title }, index) => `<button class="hero__dot" type="button" data-select-slide="${index}" aria-label="${escape(title)}" aria-pressed="${index === 0}"></button>`).join('\n      ')}
    </div>
  </section>`;
}

function features() {
  const cards = [
    ['Fast Execution', 'Engineered for fast,\nreliable order execution.'],
    ['Transparent Pricing', 'Raw spreads from\n0.0 pips', true],
    ['Global Support', '24/5 support in your\nlanguage.'],
    ['Practise on a Demo', 'Explore the platform\nwith virtual funds.'],
  ];
  return `<section class="features" aria-labelledby="features-title">
    <div class="features__panel">
      <div class="features__heading"><h2 id="features-title">Built for how<br><span>you trade</span></h2></div>
      <div class="features__grid">
        ${cards.map(([title, body, note]) => `<article class="features__card">
          <div class="features__card-heading"><span class="features__icon"><img src="/assets/images/check-circle.svg" alt="" width="18" height="18"></span><h3>${title}</h3></div>
          <p>${body}${note ? '<sup><a href="#home-footnote-1">2</a></sup>' : ''}</p>
        </article>`).join('\n        ')}
      </div>
    </div>
    <aside class="features__app" aria-label="ZERO Markets app">
      <div class="features__stores">
        <a href="https://apps.apple.com/us/app/zero-markets-trade-invest/id6505093435" target="_blank" rel="noopener"><img src="/assets/images/apple-store.webp" alt="Apple Store" width="135" height="40"></a>
        <a href="https://play.google.com/store/apps/details?id=com.zeromarkets" target="_blank" rel="noopener"><img src="/assets/images/google-play.webp" alt="Google Play" width="135" height="40"></a>
      </div>
      <h3>Your markets,<br>in your pocket</h3>
      <img src="/assets/images/phone-1.webp" alt="" width="154" height="226">
    </aside>
  </section>`;
}

function marketOverview() {
  const products = [
    ['Forex', 'forex', 'Trade major, minor and exotic currency pairs in the world’s most liquid financial market, open 24 hours a day, five days a week.'],
    ['Commodities', 'commodities', 'Trade key global commodities and respond to changing market conditions.'],
    ['Metals', 'metals', 'Trade gold, silver and other precious metals across global markets.'],
    ['Indices', 'indices', 'Trade CFDs on major global indices and respond to market movements'],
    ['Shares', 'shares', 'Trade CFDs on shares in global markets depending on your market view.'],
    ['Crypto', 'crypto', 'Trade CFDs on leading cryptocurrencies such as Bitcoin and Ethereum, 24 hours a day, seven days a week.'],
    ['ETFs', 'etfs', 'Trade ETF CFDs to access global markets, sectors and asset classes through a single position.'],
  ];
  return `<section class="market-overview" aria-labelledby="markets-title" data-markets>
    <p class="market-overview__eyebrow">Our products</p>
    <h2 id="markets-title">Explore Global CFD Markets</h2>
    <div class="market-overview__tabs" role="tablist" aria-label="CFD products">
      ${products.map(([label, key], index) => `<button class="market-overview__tab" type="button" role="tab" id="product-tab-${key}" aria-controls="product-${key}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${label}</button>`).join('\n      ')}
    </div>
    <div class="market-overview__frame">
      ${products.map(([label, key, text], index) => {
        const image = `/assets/markets/${key === 'crypto' ? 'cropto' : key}`;
        return `<article class="market-overview__product" role="tabpanel" id="product-${key}" aria-labelledby="product-tab-${key}"${index ? ' hidden' : ''}>
        <div class="market-overview__copy">
          <div>
            <span class="market-overview__icon"><img src="/assets/images/icon-currency-exchange.svg" alt="" width="18" height="18"></span>
            <h3>${label}</h3>
            <p>${text}</p>
          </div>
          ${link(['Learn more', `${markets}${key}/`], 'site-button site-button--demo market-overview__link')}
        </div>
        <div class="market-overview__image"><img src="${image}-750.webp" srcset="${image}-384.webp 384w, ${image}-640.webp 640w, ${image}-750.webp 750w" sizes="(min-width: 1024px) 50vw, 100vw" alt="${label}" loading="lazy"></div>
      </article>`;
      }).join('\n      ')}
    </div>
  </section>`;
}

function signupGuide() {
  const steps = [
    ['register', 'Register and verify', 'Create your account and complete an identity check.'],
    ['savings', 'Fund your account', 'Add funds using your preferred payment method.'],
    ['platform', 'Choose your platform', 'Select your platform and access global markets.'],
  ];
  const stepIcon = (name) => `<span class="signup-guide__icon"><img src="/assets/images/${name}.svg" alt="" width="20" height="20"></span>`;
  return `<section class="signup-guide" aria-labelledby="signup-guide-title">
    <div class="signup-guide__container">
      <div class="signup-guide__banner">
        <p class="signup-guide__eyebrow">How to sign up</p>
        <div class="signup-guide__intro">
          <h2 id="signup-guide-title">Getting started is simple</h2>
          <p>Open your account in three simple steps and start trading when you're ready.</p>
        </div>
      </div>
      <div class="signup-guide__cards">
        ${steps.map(([name, heading, text]) => `<article class="signup-guide__card">
          ${stepIcon(name)}
          <h3>${heading}</h3>
          <p>${text}</p>
        </article>`).join('\n        ')}
        <article class="signup-guide__card signup-guide__card--action">
          ${stepIcon('rocket')}
          <h3>Let's get started</h3>
          ${link(['Start trading', signIn], 'site-button site-button--green signup-guide__start')}
        </article>
      </div>
    </div>
  </section>`;
}

function funding() {
  const methods = [['Google Pay', 'google-pay'], ['Apple Pay', 'apple-pay'], ['Bank Transfer', 'bank-transfer'], ['VISA', 'visa'], ['Mastercard', 'mastercard'], ['Neteller', 'neteller']];
  return `<section class="funding" aria-labelledby="funding-title">
    <div class="funding__copy">
      <h2 id="funding-title">Fund your account your way</h2>
      <p>Choose from a range of secure payment methods and start trading in minutes.</p>
    </div>
    <ul class="funding__methods" aria-label="Payment methods">
      ${methods.map(([label, key]) => `<li><img src="/assets/payments/${key}-128.webp" srcset="/assets/payments/${key}-96.webp 96w, /assets/payments/${key}-128.webp 128w" sizes="(min-width: 1024px) 100px, 80px" alt="${label}" width="100" height="100" loading="lazy"></li>`).join('\n      ')}
    </ul>
  </section>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ZERO Markets | Zero spread forex &amp; CFD broker</title>
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="stylesheet" href="/assets/home-lower.css">
  <script type="module" src="/assets/navigation.js"></script>
  <script type="module" src="/assets/hero.js"></script>
  <script type="module" src="/assets/markets.js"></script>
  <script type="module" src="/assets/home-lower.js"></script>
</head>
<body>
  <div class="site-shell">
    ${navigation()}
    <main class="home">
      ${hero()}
      <section class="review-strip" aria-label="Trustpilot rating">
        <div class="review-strip__stars"><span>Excellent</span><img src="/assets/images/stars.svg" alt="" width="107" height="20"></div>
        <div class="review-strip__summary"><span>4.9 out of 5 based on 1,148 reviews</span><img src="/assets/images/logo.svg" alt="Trustpilot" width="80" height="20"></div>
      </section>
      ${features()}
      ${marketOverview()}
      ${signupGuide()}
      ${funding()}
      ${lowerHome({ link, destination, origin, signIn, signUp, escape })}
    </main>
    ${homeFooter({ menus, link, brand, escape })}
  </div>
</body>
</html>
`;

await writeFile(new URL('../site/index.html', import.meta.url), html);
