import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openEdge, openPage, viewports } from './edge.mjs';

const source = process.argv.includes('--source');
const origin = source ? 'https://www.zeromarkets.com/' : 'http://127.0.0.1:4197/';
const folder = fileURLToPath(new URL(`../audit/${source ? 'source' : 'local'}/lower/`, import.meta.url));
const browser = await openEdge();
const report = {};
await mkdir(folder, { recursive: true });

const sections = [
  ['app', 'Take the markets with you', '.download-app__layout', 4, 3],
  ['plans', 'Trading plans tailored to you', '.trading-plans', 1, 1],
  ['platforms', 'Trade on your preferred platform', '.platform-showcase', 3, 3],
  ['chat', 'We speak your language!', '.home-chat', 4, 4],
  ['demo', 'New to trading?', '.demo-callout', 3, 3],
  ['reviews', 'Trusted by our community', '.home-reviews', 1, 1],
];

async function take(page, locator, name) {
  await locator.scrollIntoViewIfNeeded();
  await locator.evaluate(async (element) => {
    const visibleImages = [...element.querySelectorAll('img')].filter((image) => image.getClientRects().length);
    await Promise.all(visibleImages.map((image) => {
      image.loading = 'eager';
      return Promise.race([image.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 1500))]);
    }));
  });
  await page.evaluate(() => document.fonts.ready);
  const options = {
    path: path.join(folder, `${name}.png`),
    animations: 'disabled',
    style: '.site-nav, [class*="sticky"][class*="z-99"], [data-overlayscrollbars-scrollbar], .os-scrollbar { visibility: hidden !important; }',
  };
  const box = await locator.boundingBox();
  if (box.y >= 0 && box.y + box.height <= page.viewportSize().height) {
    await page.screenshot({ ...options, clip: box });
  } else {
    await locator.screenshot(options);
  }
  return locator.evaluate((node) => ({
    rect: node.getBoundingClientRect().toJSON(),
    classes: node.className,
    children: [...node.children].map((child) => ({ tag: child.tagName, classes: child.className, rect: child.getBoundingClientRect().toJSON(), background: getComputedStyle(child).backgroundImage })),
    headings: [...node.querySelectorAll('h2,h3')].filter((child) => child.offsetWidth).map((child) => child.textContent.trim()),
    links: [...node.querySelectorAll('a[href]')].filter((child) => child.offsetWidth).map((child) => ({ text: child.textContent.trim(), url: child.href })),
    images: [...node.querySelectorAll('img')].filter((child) => child.offsetWidth).map((child) => ({ alt: child.alt, url: child.currentSrc, ok: child.naturalWidth > 0 })),
    widgets: [...node.querySelectorAll('iframe, [data-locale][data-template-id]')].map((child) => ({ src: child.src, title: child.title, classes: child.className })),
  }));
}

try {
  for (const [name, viewport] of Object.entries(viewports)) {
    const { page, context, errors } = await openPage(browser, viewport, origin);
    try {
      const result = report[name] = {};
      for (const [key, title, localSelector, desktopParents, mobileParents] of sections) {
        const heading = page.getByRole('heading', { name: title, exact: true }).filter({ visible: true });
        await heading.first().waitFor({ state: 'visible' });
        const parents = name === 'mobile' ? mobileParents : desktopParents;
        const target = source ? heading.first().locator(Array(parents).fill('..').join('/')) : page.locator(localSelector);
        result[key] = await take(page, target, `${name}-${key}`);
      }
      const footer = source ? page.getByRole('navigation', { name: 'Footer navigation' }).locator('../..') : page.locator('.home-footer');
      result.footer = await take(page, footer, `${name}-footer`);
      if (source) {
        const reviewBlock = page.getByRole('heading', { name: 'Trusted by our community', exact: true }).locator('..');
        result.reviewCards = await reviewBlock.evaluate((section) => [...section.querySelectorAll('p')].map((p) => ({ text: p.textContent.trim(), tag: p.parentElement.tagName, css: p.className })).filter((row) => row.text));
        const tiles = page.getByText('24/5 Support', { exact: true }).filter({ visible: true }).locator('../../..');
        result.resources = await take(page, tiles, `${name}-resources`);
        result.inventory = await page.evaluate(() => {
          const heading = [...document.querySelectorAll('h2')].find((node) => node.textContent.trim() === 'Fund your account your way');
          let shell = heading.parentElement;
          const footer = document.querySelector('[aria-label="Footer navigation"]');
          while (shell && !shell.contains(footer)) shell = shell.parentElement;
          const children = [...shell.children];
          const index = children.findIndex((node) => node.contains(heading));
          return children.slice(index).map((node) => ({
            css: node.className, text: node.innerText?.slice(0, 110),
            y: node.getBoundingClientRect().top + scrollY, height: node.getBoundingClientRect().height,
            background: getComputedStyle(node).backgroundImage,
          }));
        });
      } else {
        result.resources = await take(page, page.locator('.home-resources'), `${name}-resources`);
        assert.ok(Object.values(result).every((item) => item.images.every((image) => image.ok)));
        assert.equal(await page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link').count(), 41);
        assert.equal(await page.locator('.home-footer__socials a').count(), 5);
        assert.equal(await page.locator('.home-footer__documents a').count(), 2);
        assert.equal(await page.locator('.home-footer__legal p').count(), 9);
        assert.equal(await page.locator('.download-app .lower-stores a').count(), 2);
        assert.equal(await page.locator('.trading-plans__card').count(), 3);
        assert.equal(await page.locator('.platform-showcase__card').count(), 5);
        assert.equal(await page.locator('.home-chat__launch').getAttribute('href'), 'https://www.zeromarkets.com/support/live-support/');
        assert.equal(await page.locator('#home-footnote-1').count(), 1);
        assert.equal(await page.locator('.home-reviews__card').count(), 6);
        const platformTrack = page.locator('#platform-track');
        const nextPlatform = page.getByRole('button', { name: 'Next platform', exact: true });
        await nextPlatform.click();
        await page.waitForFunction(() => document.querySelector('#platform-track').scrollLeft > 0);
        await platformTrack.press('Home');
        await page.waitForFunction(() => document.querySelector('#platform-track').scrollLeft < 2);
        const reviews = page.locator('.home-reviews__track');
        await reviews.press('ArrowRight');
        await page.waitForFunction(() => document.querySelector('.home-reviews__track').scrollLeft > 0);
        await reviews.press('Home');
        await page.waitForFunction(() => document.querySelector('.home-reviews__track').scrollLeft < 2);
        if (name === 'mobile') {
          const planTrack = page.locator('#plan-track');
          assert.ok(await planTrack.evaluate((track) => track.scrollLeft > 0));
          await page.getByRole('button', { name: 'Show Demo', exact: true }).click();
          assert.equal(await page.getByRole('button', { name: 'Show Demo', exact: true }).getAttribute('aria-pressed'), 'true');
          await page.waitForFunction(() => document.querySelector('#plan-track').scrollLeft < 2);
          await page.getByRole('button', { name: 'Show Standard', exact: true }).click();
        }
        assert.deepEqual(errors, []);
      }
      result.errors = errors;
      if (!source) {
        await page.evaluate(() => {
          document.activeElement?.blur();
          window.scrollTo(0, 0);
        });
        await page.screenshot({ path: path.join(folder, `${name}-full-home.png`), fullPage: true, animations: 'disabled' });
      }
    } finally {
      await context.close();
    }
  }
  await writeFile(path.join(folder, 'geometry.json'), JSON.stringify(report, null, 2));
  console.log(source ? 'Source lower-homepage captures saved at both viewports.' : 'Local lower-homepage captures and interaction checks passed at both viewports.');
} finally {
  await browser.close();
}
