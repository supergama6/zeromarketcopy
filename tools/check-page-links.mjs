import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { openEdge, viewports } from './edge.mjs';

const origin = 'http://127.0.0.1:4197';
const site = 'https://www.zeromarkets.com';
const browser = await openEdge();
const verified = [];

async function go(page, route) {
  const response = await page.goto(`${origin}${route}`, { waitUntil: 'load' });
  assert.equal(response.status(), 200);
  if (route !== '/') await page.locator('html[data-public-links-ready]').waitFor({ state: 'attached' });
}

async function clickTo(page, locator, route) {
  await Promise.all([page.waitForURL(`${origin}${route}`), locator.click()]);
  if (route !== '/') await page.locator('html[data-public-links-ready]').waitFor({ state: 'attached' });
}

try {
  const desktop = await browser.newPage({ viewport: viewports.desktop, reducedMotion: 'reduce' });
  await go(desktop, '/');
  await desktop.locator('.site-nav__primary').getByRole('link', { name: 'Trading', exact: true }).hover();
  await clickTo(desktop, desktop.locator('.site-nav__mega').getByRole('link', { name: 'Forex', exact: true }), '/trading/forex/');
  assert.match(await desktop.locator('h1:visible').first().textContent(), /Forex trading/);
  await clickTo(desktop, desktop.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'MetaTrader 5', exact: true }), '/platforms/metatrader-5/');
  await desktop.getByText('EN', { exact: true }).filter({ visible: true }).first().hover();
  await clickTo(desktop, desktop.getByText('한국어', { exact: true }).filter({ visible: true }).first(), '/ko/platforms/metatrader-5/');
  assert.match(await desktop.locator('html').getAttribute('lang'), /^ko(?:-|$)/);
  await desktop.getByText(/^(KO|KR)$/, { exact: true }).filter({ visible: true }).first().hover();
  await clickTo(desktop, desktop.getByText('English', { exact: true }).filter({ visible: true }).first(), '/platforms/metatrader-5/');
  const webTrader = desktop.locator(`a[href="${site}/webtrader-5-login/"]`);
  assert.ok(await webTrader.count());
  verified.push('Desktop homepage → Forex → footer MetaTrader 5 → Korean and back, with official WebTrader link');

  await go(desktop, '/support/faq/');
  const faq = desktop.getByRole('button', { name: 'Account opening & management', exact: true });
  await faq.click();
  const question = desktop.getByText('How do I open a live trading account?', { exact: true }).filter({ visible: true }).first();
  await question.click();
  const answer = desktop.getByText('Click Open Account, complete the online application and verify your identity.', { exact: false }).filter({ visible: true }).first();
  await answer.waitFor();
  assert.ok((await answer.boundingBox()).height > 0);
  verified.push('FAQ switches category and expands a question');

  await go(desktop, '/pricing/spreads/');
  const search = desktop.getByRole('searchbox', { name: 'Search by Symbol', exact: true }).filter({ visible: true }).first();
  await search.fill('EURUSD');
  await desktop.getByRole('rowheader', { name: 'EURUSD', exact: true }).first().waitFor();
  await desktop.locator('.local-market-snapshot').filter({ visible: true }).first().waitFor();
  const commodities = desktop.getByRole('button', { name: 'Commodities Spread', exact: true }).first();
  await commodities.click();
  assert.equal(await commodities.getAttribute('aria-expanded'), 'true');
  await desktop.locator('[data-category="COMMODITIES"]').filter({ visible: true }).first().waitFor();
  verified.push('Pricing uses local instrument data, search and category switching');

  await go(desktop, '/tools/economic-calendar/');
  const calendar = desktop.getByRole('link', { name: 'Open the economic calendar on ZERO Markets', exact: true });
  assert.equal(await calendar.getAttribute('href'), `${site}/tools/economic-calendar/`);
  await go(desktop, '/education/video-tutorials/');
  assert.ok((await desktop.locator('[data-local-video]').count()) > 5);
  verified.push('External economic-calendar and tutorial-player destinations are exposed');

  const mobile = await browser.newPage({ viewport: viewports.mobile, reducedMotion: 'reduce' });
  await go(mobile, '/');
  await mobile.getByRole('button', { name: 'Open menu', exact: true }).click();
  const drawer = mobile.locator('#mobile-navigation');
  await drawer.getByRole('button', { name: 'Accounts', exact: true }).click();
  await clickTo(mobile, drawer.getByRole('link', { name: 'Standard Account', exact: true }), '/accounts/standard-account/');
  assert.match(await mobile.locator('h1:visible').first().textContent(), /standard/i);
  await mobile.getByRole('button', { name: 'Open menu', exact: true }).click();
  await clickTo(mobile, mobile.locator('#mobile-navigation').getByRole('link', { name: 'About', exact: true }), '/about-us/');
  await clickTo(mobile, mobile.getByRole('link', { name: 'zeromarkets', exact: true }).filter({ visible: true }).first(), '/');
  verified.push('Mobile homepage drawer → Standard Account → About → homepage');

  await writeFile(new URL('../audit/subpages/local/interactive-links.json', import.meta.url), JSON.stringify({ origin, verified }, null, 2));
  verified.forEach((name) => console.log(name));
} finally {
  await browser.close();
}
