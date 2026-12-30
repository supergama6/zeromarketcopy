const assets = '/assets/home-lower';
const stores = [
  ['Download on the App Store', 'https://apps.apple.com/us/app/zero-markets-trade-invest/id6505093435', 'apple-store'],
  ['Get it on Google Play', 'https://play.google.com/store/apps/details?id=com.zeromarkets', 'google-play'],
];

const plans = [
  ['Demo', 'Practise trading in a risk-free environment using virtual funds and full platform access.', 'US$0', '/ month', ['Trade with virtual funds', 'No verification required', 'Full platform access', 'Instant account setup']],
  ['Standard', 'Get started with a simple, versatile trading account offering competitive pricing.', 'US$100.00', 'or Equivalent', ['Spreads from 1.0 pips', 'No Commission', 'Full platform access', 'Full product access']],
  ['Super Zero', 'Designed for experienced traders seeking raw spreads and low-cost execution.', 'US$100.00', 'or Equivalent', ['Spreads from 0.0 pips', 'US$5.0 Commission per lot', 'Full platforms access', 'Tight, low-cost execution']],
];

const platforms = [
  ['ZERO Markets App', 'zero-app', 'zero', 36, 24, 'Trade and manage your positions on iOS and Android.'],
  ['TradingView', 'trading-view', 'tradingview', 36, 19, 'Advanced charting and direct trading from your ZERO Markets account.'],
  ['MetaTrader 5 ( MT5)', 'metatrader-5', 'mt5', 36, 36, 'Fast execution, advanced charting and Expert Advisors, with access to a wide range of global markets across desktop, web and mobile.'],
  ['MetaTrader 4 (MT4)', 'metatrader-4', 'mt4', 40, 40, 'The classic trading platform, with one-click trading and Expert Advisors, across desktop, web and mobile ..'],
  ['BlackArrow', 'blackarrow', 'blackarrow', 37, 32, 'Institutional-grade tools and automation in one customisable trading platform.'],
];

const chatMessages = [
  ['agent', 'Hi there! Welcome to ZERO Markets. How can we help you today?'],
  ['visitor', 'Hi! How can I open a trading account?'],
  ['agent', 'Great question! Once you’ve completed our identity verification and passed our suitability assessment, you can open a trading account directly from your Client Portal.'],
  ['visitor', 'Ok, thank you!'],
  ['agent', '...'],
];

const reviews = [
  ['Douglas Pires', 'Oct 24, 2026', 'DO', 'Excellent and prompt service from João Bertoncini.'],
  ['Gustavo Araújo', 'Aug 14, 2026', 'GU', 'Amazing broker, fast withdraws, low spreads... Perfect'],
  ['SJ', 'Apr 1, 2020', 'SJ', 'What a surprise, the customer support called me 2 minutes after I signed up for the their Demo account. He was just checking if everything is ok about my verification process (which is silky smooth, btw). And The 100K virtue money in the Demo account is just enough to test out all the theories (like I know which one to choose...lol). Over all, ZERO is such a good surprise, Highly Recommend.'],
  ['Flávio Serafim Nogueira', 'Date of experience: Nov 27, 2026', 'FL', 'Perfect, quick and efficient service from Mr. João Bertoncini. Thank you.'],
  ['Rodrigo Fukuoka', 'Date of experience: Nov 25, 2026', 'RO', 'Support solved the problem as fast as I needed.'],
  ['Giuliano Karoleski', 'Nov 21, 2024', 'GI', 'The support is amazing... Always promptly attended to via WhatsApp. I highly recommend it.'],
];

const resources = [
  ['24/5 Support', 'support', 'Our multilingual support team is available 24/5 to assist with your enquiries.'],
  ['Got any questions?', 'help', 'Visit our FAQ page for quick answers, or get in touch with our team for support.'],
  ['Market analysis', 'news', 'Explore market news, insights and analysis on our blog, and follow us on social media for the latest updates on global markets.'],
];

const socials = [
  ['Instagram', 'instagram.webp', 'https://www.instagram.com/zeromarkets?igsh=Y3psMG42cGwza3Vt'],
  ['Facebook', 'facebook.webp', 'https://www.facebook.com/ZeroMarkets'],
  ['X', 'x.webp', 'https://x.com/ZEROmarkets'],
  ['WhatsApp', 'whatsapp.svg', 'https://api.whatsapp.com/send?phone=61493062952'],
  ['YouTube', 'youtube.svg', 'https://www.youtube.com/channel/UClhPu1CPwW0W26iPN1sKoWQ', 17],
];

const legal = [
  ['Risk warning:', 'Derivatives are leveraged products with a high level of risk and may not be suitable for all investors. You could lose all of the funds you deposit. Commissions, spreads, interest, platform fees, dividend adjustments, variation margin and other charges may apply.'],
  ['General information:', 'This website is for general information only. It is not financial advice, does not take into account your objectives, financial situation or needs, and is not an offer or solicitation to trade. It is not intended for any person in a jurisdiction where its use would be contrary to local law. You access this website on your own initiative and are responsible for complying with local laws.'],
  ['Your service provider:', 'ZERO Markets is a trading name used by separate legal entities in different jurisdictions. Your service provider and counterparty is the entity named in your client agreement. Unless your client agreement states otherwise, accounts opened through this website are provided by Zero Markets LLC. Please read your client agreement and legal documents carefully before trading, so you understand which entity you are contracting with, how it is regulated and which protections apply. If anything is unclear, contact us before you trade.'],
  ['Group entities:', "The entities below are listed for information only. This does not mean you are, or will become, a client of any of them, and one entity's licence does not extend to another. Each entity provides services only within the scope of its own licence or registration. Clients of Zero Markets LLC do not have access to the regulatory protections, dispute resolution schemes or compensation arrangements available to clients of the other entities, including those in Australia and New Zealand."],
  ['Zero Markets Australia Pty Ltd', '(ABN 94 125 113 117, AFSL 313016) is authorised and regulated by ASIC and offers derivatives only to residents of Australia.'],
  ['Zero Markets (NZ) Limited', '(NZBN 9429046269300, FSP 569807) is licensed and regulated by the FMA and offers derivatives only to residents of New Zealand.'],
  ['Zero Financial Ltd', 'is licensed as an Investment Dealer by the Financial Services Commission of Mauritius (Licence No. GB21026308).'],
  ['Zero Markets LLC', 'is incorporated in St. Vincent and the Grenadines (registration number 503 LLC 2020) and does not hold a licence from any of the regulators named above.'],
  ['Restricted jurisdictions:', 'We do not accept residents of Canada, the United States, European Union Member States, Malaysia, Indonesia or Thailand, or of jurisdictions subject to FATF high-risk measures or international sanctions, including Afghanistan, Cuba, Iraq, Iran, Liberia, Libya, Myanmar, North Korea, Palestine, Russia, Somalia, Sudan, Syria and Yemen.'],
];

function image(name, alt, width, height) {
  return `<img src="${assets}/${name}" alt="${alt}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}

function storeLinks(className, svg = true) {
  return `<div class="${className}">${stores.map(([label, href, badge]) => {
    const icon = svg ? image(`${badge}.svg`, label, 135, 40) : `<img src="/assets/images/${badge}.webp" alt="${label}" width="135" height="40" loading="lazy">`;
    return `<a href="${href}" target="_blank" rel="noopener">${icon}</a>`;
  }).join('\n    ')}</div>`;
}

function carouselControls(id, labels, initial = 0) {
  return `<div class="lower-carousel__controls">
    <button type="button" class="lower-carousel__arrow" data-slide-step="-1" aria-label="Previous ${id}" aria-controls="${id}-track">${image('arrow-back.svg', '', 24, 24)}</button>
    <div class="lower-carousel__dots" role="group" aria-label="Select ${id}">
      ${labels.map((label, index) => `<button type="button" class="hero__dot" data-slide-index="${index}" aria-label="Show ${label}" aria-controls="${id}-track" aria-pressed="${index === initial}"></button>`).join('\n      ')}
    </div>
    <button type="button" class="lower-carousel__arrow" data-slide-step="1" aria-label="Next ${id}" aria-controls="${id}-track">${image('arrow-forward.svg', '', 24, 24)}</button>
  </div>`;
}

function downloadApp() {
  return `<section class="download-app" aria-labelledby="download-app-title">
    <div class="download-app__layout">
      <div class="download-app__background"></div>
      <picture class="download-app__phone">
        <source media="(max-width: 767px)" srcset="${assets}/app-phone-mobile.webp" width="686" height="842">
        ${image('app-phone.webp', 'ZERO Markets app trading chart on iPhone', 768, 1024)}
      </picture>
      <div class="download-app__copy">
        <h2 id="download-app-title" class="lower-title">Take the markets with you</h2>
        <p>Download the ZERO Markets app to stay connected to global markets with real-time updates and the flexibility to trade wherever you are.</p>
        ${storeLinks('lower-stores')}
      </div>
    </div>
  </section>`;
}

function tradingPlans(link, signIn) {
  return `<section class="trading-plans lower-inset" aria-labelledby="plans-title" data-lower-carousel data-initial-slide="1">
    <p class="lower-eyebrow">Our plan</p>
    <h2 class="lower-title lower-title--center" id="plans-title">Trading plans tailored to you</h2>
    <div class="trading-plans__frame">
      <div class="trading-plans__track lower-carousel__track" id="plan-track" data-lower-track tabindex="0" aria-label="Trading plans">
        ${plans.map(([title, copy, price, interval, benefits], index) => `<article class="trading-plans__card${index === 1 ? ' trading-plans__card--featured' : ''}" data-lower-slide>
          ${index === 1 ? '<p class="trading-plans__badge">Most popular</p>' : ''}
          <div class="trading-plans__panel">
            <span class="lower-icon">${image('plan-asterisk.svg', '', 20, 20)}</span>
            <h3>${title}</h3>
            <p class="trading-plans__description">${copy}</p>
            <p class="trading-plans__price"><strong>${price}</strong> ${interval}</p>
            <ul class="trading-plans__list">${benefits.map((benefit) => `<li>${image('plan-check.svg', '', 20, 20)}<span>${benefit}</span></li>`).join('')}</ul>
            ${link(['Get started', signIn], `site-button ${index === 1 ? 'site-button--light' : 'site-button--login'}`)}
          </div>
        </article>`).join('\n        ')}
      </div>
      ${carouselControls('plan', plans.map(([title]) => title), 1)}
    </div>
  </section>`;
}

function platformShowcase(destination) {
  return `<section class="platform-showcase" aria-labelledby="platform-showcase-title" data-lower-carousel>
    <div class="platform-showcase__header">
      <div>
        <p class="lower-eyebrow">World class platform</p>
        <h2 id="platform-showcase-title" class="lower-title">Trade on your preferred platform</h2>
      </div>
      <a href="${destination('/platforms/')}" class="platform-showcase__compare site-button">Compare platforms ${image('platform-arrow.svg', '', 24, 24)}</a>
    </div>
    <div class="platform-showcase__track lower-carousel__track" id="platform-track" data-lower-track tabindex="0" aria-label="Trading platforms">
      ${platforms.map(([title, slug, icon, width, height, copy]) => `<a class="platform-showcase__card" href="${destination(`/platforms/${slug}/`)}" data-lower-slide>
        <span class="lower-icon">${image(`platform-${icon}.svg`, '', width, height)}</span>
        <div><h3>${title}</h3><p>${copy}</p></div>
      </a>`).join('\n      ')}
    </div>
    ${carouselControls('platform', platforms.map(([title]) => title))}
  </section>`;
}

function liveChat(origin) {
  const url = `${origin}/support/live-support/`;
  return `<section class="home-chat lower-inset" aria-labelledby="home-chat-title">
    <div class="home-chat__frame">
      <div class="home-chat__intro">
        <p class="lower-eyebrow">Live chat</p>
        <h2 id="home-chat-title" class="lower-title">We speak your language!</h2>
        <p>Got a question? Join our Live Chat.</p>
        <a class="home-chat__launch" data-official-service href="${url}">Live chat now</a>
      </div>
      <div class="home-chat__preview" aria-label="Example support conversation">
        <div class="home-chat__agent"><span class="lower-icon">${image('chat-headset.svg', '', 24, 24)}</span><div><h3>ZERO Markets</h3><p>• Online</p></div></div>
        <ol class="home-chat__messages">
          ${chatMessages.map(([side, text]) => `<li class="home-chat__message home-chat__message--${side}"><p>${text}</p><time datetime="10:32">10:32</time></li>`).join('\n          ')}
        </ol>
        <div class="home-chat__reply"><a href="${url}" data-official-service aria-label="Open live support to send a message">Type your message ${image('chat-send.svg', '', 24, 24)}</a></div>
      </div>
    </div>
  </section>`;
}

function demoCallout(link, signIn, signUp) {
  return `<section class="demo-callout lower-inset" aria-labelledby="demo-callout-title">
    <div class="demo-callout__banner">
      <h2 class="lower-title" id="demo-callout-title">New to trading?</h2>
      <p>Use a demo account to practise trading with virtual funds and build confidence before moving to live trading.</p>
      <div class="demo-callout__buttons">
        ${link(['Open account', signUp], 'site-button site-button--green')}
        ${link(['Free demo', signIn], 'site-button site-button--login')}
      </div>
    </div>
  </section>`;
}

function testimonials(escape) {
  const stars = image('review-star.svg', '', 20, 20).repeat(5);
  return `<section class="home-reviews" aria-labelledby="home-reviews-title">
    <p class="lower-eyebrow">Testimonials</p>
    <h2 id="home-reviews-title" class="lower-title lower-title--center">Trusted by our community</h2>
    <div class="home-reviews__track lower-carousel__track" data-lower-track tabindex="0" aria-label="Customer testimonials">
      ${reviews.map(([name, date, initials, quote]) => `<figure class="home-reviews__card" data-lower-slide>
        <div class="home-reviews__rating" aria-label="5 out of 5 stars">${stars}</div>
        <blockquote><p>&quot;${escape(quote)}&quot;</p></blockquote>
        <figcaption><span class="home-reviews__avatar" aria-hidden="true">${initials}</span><p>${escape(name)}<br>${escape(date)}</p></figcaption>
      </figure>`).join('\n      ')}
    </div>
  </section>`;
}

function resourceCards() {
  return `<div class="home-resources" aria-label="Support resources">
    <div class="home-resources__grid">
      ${resources.map(([title, icon, text]) => `<article class="home-resources__card">
        <span class="home-resources__icon lower-icon"><span>${image(`resource-${icon}.svg`, '', 20, 20)}${image('resource-arrow.svg', '', 20, 20)}</span></span>
        <h3>${title}</h3><p>${text}</p>
      </article>`).join('\n      ')}
    </div>
  </div>`;
}

export function lowerHome({ link, destination, origin, signIn, signUp, escape }) {
  return [downloadApp(), tradingPlans(link, signIn), platformShowcase(destination), liveChat(origin), demoCallout(link, signIn, signUp), testimonials(escape),
    '<aside class="home__notes" aria-label="Trading notes"><p id="home-footnote-1">1 &amp; 2 commission applies</p></aside>', resourceCards()].join('\n      ');
}

export function homeFooter({ menus, link, brand, escape }) {
  return `<footer class="home-footer">
    <div class="home-footer__panel">
      <div class="home-footer__brand">${brand(175, 40)}</div>
      <nav class="home-footer__nav" aria-label="Footer navigation">
        ${menus.map(({ name, path, id, groups }) => `<div>
          <h2>${link([name, path], 'home-footer__category')}</h2>
          <ul>${groups.flatMap(({ links }) => links).map((entry) => `<li>${link(id === 'platforms' && entry[0] === 'ZERO App' ? ['ZERO Markets App', entry[1]] : entry, 'home-footer__link')}</li>`).join('')}</ul>
        </div>`).join('\n        ')}
      </nav>
      <div class="home-footer__media">
        <div class="home-footer__socials" aria-label="Social media">
          ${socials.map(([label, icon, href, height = 24]) => `<a href="${href}" target="_blank" rel="noopener" aria-label="${label}">${image(`social-${icon}`, '', 24, height)}</a>`).join('\n          ')}
        </div>
        ${storeLinks('lower-stores', false)}
      </div>
      <div class="home-footer__fine-print">
        <div class="home-footer__documents">
          ${link(['Client Agreement', '/assets/pdf/(en)/Zero_Markets_LLC_Client_Agreement_29122026.pdf'], 'home-footer__document')}
          ${link(['Privacy policy', '/assets/pdf/(en)/Zero_Markets_LLC_Privacy_Policy_20112026.pdf'], 'home-footer__document')}
        </div>
        <p>© 2026 ZERO Markets. All rights reserved.</p>
      </div>
    </div>
    <div class="home-footer__legal">
      ${legal.map(([label, text]) => `<p><strong>${escape(label)}</strong> ${escape(text)}</p>`).join('\n      ')}
    </div>
  </footer>`;
}
