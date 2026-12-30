import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openEdge, openPage, viewports } from './edge.mjs';

const source = process.argv.includes('--source');
const origin = source ? 'https://www.zeromarkets.com/' : 'http://127.0.0.1:4197/';
const folder = fileURLToPath(new URL(`../audit/${source ? 'source' : 'local'}/`, import.meta.url));
const browser = await openEdge();
const checks = [];
const layouts = [];
const states = [];
const errors = [];
await mkdir(folder, { recursive: true });

async function verify(name, operation) {
  await operation();
  checks.push(name);
}

async function paint(page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function collectResponsive(page) {
  for (const width of [320, 390, 640, 768, 1024, 1279, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await paint(page);
    const layout = await page.evaluate(() => {
      const element = [...document.querySelectorAll('img[alt="zeromarkets"]')].find((image) => {
        const box = image.getBoundingClientRect();
        return box.width && box.y < 100;
      });
      const hero = document.querySelector('.hero, img[alt="Homepage Banner"]');
      return {
        viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
        logoWidth: element?.getBoundingClientRect().width, heroWidth: hero?.getBoundingClientRect().width,
        heroHeight: hero?.getBoundingClientRect().height, heroLeft: hero?.getBoundingClientRect().left,
      };
    });
    layouts.push(layout);
    if (!source) {
      assert.equal(layout.documentWidth, width, `Horizontal overflow at ${width}px`);
      assert.equal(layout.logoWidth, width < 1280 ? 88 : 132, `Navbar breakpoint at ${width}px`);
    }
  }
}

async function carousel(page, viewportName) {
  await verify(`${viewportName} carousel selects each slide`, async () => {
    const controls = page.locator('button[aria-pressed][aria-label]').filter({ visible: true });
    for (const label of [/^Regulation and Client Funds/, /^Flexible Funding Options/, /^Trade on Your Preferred Platform/, /^Trade Forex and CFDs Across Global Markets/]) {
      const button = controls.and(page.getByRole('button', { name: label })).first();
      await button.click();
      await button.and(page.locator('[aria-pressed="true"]')).waitFor({ state: 'visible', timeout: 5000 });
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      await page.getByRole('heading', { name: label }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 5000 });
    }
    if (!source) {
      await controls.and(page.getByRole('button', { name: /^Trade Forex and CFDs/ })).first().press('ArrowRight');
      assert.equal(await controls.and(page.getByRole('button', { name: /^Regulation and Client Funds/ })).first().getAttribute('aria-pressed'), 'true');
    }
  });
}

async function desktop(page) {
  const trigger = page.getByRole('button', { name: 'Trading submenu', exact: true });
  const panel = page.locator('.site-nav__mega');
  await verify('desktop hover enters and exits the dropdown', async () => {
    await page.getByRole('link', { name: 'Trading', exact: true }).first().hover();
    await panel.getByRole('link', { name: 'Forex', exact: true }).hover();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    await page.mouse.move(5, 600);
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  });
  await verify('desktop ArrowDown and Escape move and restore keyboard focus', async () => {
    await trigger.focus();
    await trigger.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Forex');
    await page.keyboard.press('Escape');
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    assert.equal(await trigger.evaluate((element) => element === document.activeElement), true);
  });
  await verify('desktop language menu exposes Korean destination', async () => {
    const locale = page.getByRole('button', { name: 'Language', exact: true });
    await locale.focus();
    await locale.press('Enter');
    assert.equal(await page.getByRole('link', { name: '한국어' }).getAttribute('href'), '/ko/');
    await page.keyboard.press('Escape');
    assert.equal(await locale.getAttribute('aria-expanded'), 'false');
  });
}

async function mobile(page) {
  const open = page.getByRole('button', { name: 'Open menu', exact: true });
  const close = page.getByRole('button', { name: 'Close menu', exact: true });
  const drawer = page.locator('#mobile-navigation');
  await verify(`mobile menu and exclusive nested panels close with ${source ? 'the menu button' : 'Escape'}`, async () => {
    await open.click();
    assert.equal(await drawer.isVisible(), true);
    const trading = drawer.getByRole('button', { name: 'Trading', exact: true });
    const pricing = drawer.getByRole('button', { name: 'Pricing', exact: true });
    await trading.click();
    assert.equal(await trading.getAttribute('aria-expanded'), 'true');
    await pricing.click();
    states.push({ name: 'mobile accordion state after selecting Pricing', trading: await trading.getAttribute('aria-expanded'), pricing: await pricing.getAttribute('aria-expanded') });
    if (source) {
      assert.equal(await trading.getAttribute('aria-expanded'), 'false');
      assert.equal(await pricing.getAttribute('aria-expanded'), 'true');
      await close.click();
    } else {
      assert.equal(await trading.getAttribute('aria-expanded'), 'false');
      assert.equal(await pricing.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
    }
    assert.equal(await drawer.isVisible(), false);
    if (!source) assert.equal(await open.evaluate((element) => element === document.activeElement), true);
  });
}

async function featureSnapshot(page, viewportName) {
  const heading = page.getByRole('heading', { name: /built for how/i });
  const feature = source ? heading.locator('../../..') : page.locator('.features');
  await feature.scrollIntoViewIfNeeded();
  const dimensions = await feature.boundingBox();
  await feature.evaluate((element) => Promise.all([...element.querySelectorAll('img')].filter((img) => img.offsetWidth).map((img) => {
    img.loading = 'eager';
    return Promise.race([img.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
  })));
  await feature.screenshot({
    path: path.join(folder, `${viewportName}-features.png`),
    animations: 'disabled',
    style: '[class*="sticky"][class*="z-99"], .site-nav { visibility: hidden !important; }',
  });
  states.push({ name: `${viewportName} features`, width: dimensions.width, height: dimensions.height });
}

async function marketTabs(page, viewportName) {
  const title = page.getByRole('heading', { name: 'Explore Global CFD Markets' });
  const section = source ? title.locator('..') : page.locator('.market-overview');
  const tabs = source ? title.locator('xpath=following-sibling::*[1]') : section.getByRole('tablist');
  await section.scrollIntoViewIfNeeded();
  const firstImage = section.getByRole('img', { name: 'Forex', exact: true });
  await firstImage.evaluate((image) => {
    image.loading = 'eager';
    return Promise.race([image.decode(), new Promise((resolve) => setTimeout(resolve, 3000))]);
  });
  await section.screenshot({ path: path.join(folder, `${viewportName}-markets.png`), animations: 'disabled', style: '[class*="sticky"][class*="z-99"], .site-nav { visibility: hidden !important; }' });
  await verify(`${viewportName} all seven market tabs change the visible panel`, async () => {
    for (const label of ['Commodities', 'Metals', 'Indices', 'Shares', 'Crypto', 'ETFs', 'Forex']) {
      const tab = source ? tabs.getByText(label, { exact: true }) : tabs.getByRole('tab', { name: label, exact: true });
      await tab.click();
      await section.getByRole('heading', { name: label, exact: true }).waitFor({ state: 'visible' });
      if (!source) assert.equal(await tab.getAttribute('aria-selected'), 'true');
    }
    if (!source) {
      await tabs.getByRole('tab', { name: 'Forex', exact: true }).press('End');
      assert.equal(await tabs.getByRole('tab', { name: 'ETFs', exact: true }).getAttribute('aria-selected'), 'true');
    }
  });
}

async function signupSnapshot(page, viewportName) {
  const heading = page.getByRole('heading', { name: 'Getting started is simple' });
  const section = source ? heading.locator('../../../..') : page.locator('.signup-guide');
  await section.scrollIntoViewIfNeeded();
  await section.evaluate((element) => Promise.all([...element.querySelectorAll('img')].map((image) => {
    image.loading = 'eager';
    return Promise.race([image.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
  })));
  await section.screenshot({ path: path.join(folder, `${viewportName}-signup.png`), animations: 'disabled', style: '[class*="sticky"][class*="z-99"], .site-nav { visibility: hidden !important; }' });
  await verify(`${viewportName} signup guide has three steps and the expected destination`, async () => {
    for (const label of ['Register and verify', 'Fund your account', 'Choose your platform']) {
      assert.equal(await section.getByRole('heading', { name: label, exact: true }).count(), 1);
    }
    assert.equal(await section.getByRole('link', { name: 'Start trading', exact: true }).getAttribute('href'), 'https://trader.zeromarkets.com/sessions/signin');
  });
}

async function fundingSnapshot(page, viewportName) {
  const heading = page.getByRole('heading', { name: 'Fund your account your way' });
  const section = source ? heading.locator('../..') : page.locator('.funding');
  await section.scrollIntoViewIfNeeded();
  await verify(`${viewportName} funding shows the six public payment methods`, async () => {
    const logos = section.locator('img').filter({ visible: true });
    assert.equal(await logos.count(), 6);
    const ready = await logos.evaluateAll(async (images) => Promise.all(images.map(async (image) => {
      image.loading = 'eager';
      try {
        await image.decode();
        return image.naturalWidth > 0;
      } catch {
        return false;
      }
    })));
    assert.ok(ready.every(Boolean));
  });
  await section.screenshot({ path: path.join(folder, `${viewportName}-funding.png`), animations: 'disabled', style: '[class*="sticky"][class*="z-99"], .site-nav { visibility: hidden !important; }' });
}

try {
  for (const [name, viewport] of Object.entries(viewports)) {
    const { page, context, errors: pageErrors } = await openPage(browser, viewport, origin);
    try {
      await page.getByRole('heading', { name: /built for how/i }).waitFor({ state: 'visible' });
      if (name === 'desktop') {
        if (!source) await desktop(page);
        await collectResponsive(page);
        await page.setViewportSize(viewport);
        await paint(page);
      } else {
        await mobile(page);
      }
      await carousel(page, name);
      await featureSnapshot(page, name);
      await marketTabs(page, name);
      await signupSnapshot(page, name);
      await fundingSnapshot(page, name);
      if (!source) assert.deepEqual(pageErrors, [], `${name} browser errors`);
      errors.push(...pageErrors);
    } finally {
      await context.close();
    }
  }
  const report = { origin, edge: browser.version(), checks, layouts, states, errors };
  await writeFile(path.join(folder, 'checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
