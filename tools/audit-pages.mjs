import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEdge, viewports } from './edge.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const audit = path.join(root, 'audit', 'subpages');
const manifest = JSON.parse(await readFile(path.join(audit, 'routes.json'), 'utf8'));
const source = process.argv.includes('--source');
const all = process.argv.includes('--all');
const origin = source ? manifest.origin : 'http://127.0.0.1:4197';
const label = source ? 'source' : 'local';
const output = path.join(audit, label);
const report = [];
const browsers = await openEdge();
const routes = ['/', ...manifest.routes.filter((row) => row.bytes).map((row) => row.route)];
const routeSet = new Set(routes);
const examples = ['/', '/trading/', '/trading/forex/', '/platforms/metatrader-5/', '/tools/pip-calculator/', '/tools/economic-calendar/', '/tools/copy-trading/', '/tools/pamm/', '/pricing/spreads/', '/accounts/deposit-funds/', '/support/faq/', '/support/contact-us/', '/education/video-tutorials/', '/about-us/legal-documents/', '/ko/', '/ko/trading/forex/'];
await mkdir(output, { recursive: true });

async function checkPage(context, route, viewportName) {
  const page = await context.newPage();
  const errors = [];
  const badRequests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (response.status() >= 400 && url.origin === origin) badRequests.push({ status: response.status(), url: url.pathname + url.search });
  });
  const result = { route, viewport: viewportName, errors, badRequests };
  try {
    const response = await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded', timeout: 25000 });
    result.status = response.status();
    const mobileHeroUsesH2 = viewportName === 'mobile' && /\/tools\/(?:copy-trading|pamm)\/$/.test(route);
    await page.locator(mobileHeroUsesH2 ? 'h1:visible, h2:visible' : 'h1:visible').first().waitFor({ state: 'visible', timeout: 9000 });
    if (!source && route !== '/') await page.locator('html[data-public-links-ready]').waitFor({ state: 'attached', timeout: 7000 });
    await page.evaluate(async () => {
      const topImages = [...document.images].filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.width && rect.bottom > 0 && rect.top < innerHeight;
      });
      await Promise.race([
        Promise.allSettled([document.fonts.ready, ...topImages.map((image) => {
          image.loading = 'eager';
          return image.decode();
        })]),
        new Promise((resolve) => setTimeout(resolve, 2100)),
      ]);
    });
    const snapshot = await page.evaluate(() => {
      const visible = (element) => element.getClientRects().length && getComputedStyle(element).visibility === 'visible';
      return {
        title: document.title,
        language: document.documentElement.lang,
        heading: ([...document.querySelectorAll('h1')].find(visible) ?? [...document.querySelectorAll('h2')].find(visible))?.textContent.trim(),
        height: document.documentElement.scrollHeight,
        width: document.documentElement.scrollWidth,
        assets: [...document.images].filter(visible).map((image) => ({ url: image.currentSrc || image.src, ok: image.complete && image.naturalWidth > 0 })),
        links: [...new Set([...document.querySelectorAll('a[href]:not([data-official-service])')].map((anchor) => anchor.href))],
      };
    });
    Object.assign(result, snapshot);
    if (examples.includes(route)) {
      const filename = route === '/' ? 'home' : route.split('/').filter(Boolean).join('--');
      await page.screenshot({ path: path.join(output, `${viewportName}-${filename}.png`), animations: 'disabled' });
    }
    if (!source) {
      const knownPages = (url) => routeSet.has(`${url.pathname.replace(/\/$/, '')}/`);
      result.publicLinks = result.links.filter((href) => {
        const url = new URL(href);
        return url.origin === origin && knownPages(url);
      }).length;
      result.unlocalized = result.links.filter((href) => {
        const url = new URL(href);
        return url.origin === manifest.origin && knownPages(url);
      });
    }
  } catch (error) {
    result.failure = error.message;
  } finally {
    await page.close();
  }
  return result;
}

async function contextFor(viewport) {
  const context = await browsers.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-US' });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    const excluded = route.request().resourceType() === 'media' || /\.(?:mp4|webm|mp3|m4a|wav|ogg)(?:$|[?#])/i.test(url.pathname);
    return !excluded && url.origin === origin ? route.continue() : route.abort();
  });
  return context;
}

try {
  for (const [name, viewport] of Object.entries(viewports)) {
    const context = await contextFor(viewport);
    try {
      const candidates = all ? routes : examples;
      for (let index = 0; index < candidates.length; index += 4) {
        const group = await Promise.all(candidates.slice(index, index + 4).map((route) => checkPage(context, route, name)));
        report.push(...group);
        if (index % 20 === 0 || index + 4 >= candidates.length) console.log(`${label} ${name}: ${Math.min(index + 4, candidates.length)}/${candidates.length} routes`);
      }
    } finally {
      await context.close();
    }
  }
  await writeFile(path.join(output, all ? 'all-routes.json' : 'sample-routes.json'), JSON.stringify(report, null, 2));
  const failures = report.filter((entry) => entry.status !== 200 || entry.failure || !entry.heading);
  const notLocal = report.flatMap((entry) => entry.unlocalized ?? []);
  console.log(`${report.length - failures.length}/${report.length} viewport-route checks rendered. ${new Set(notLocal).size} known routes still linked to the original.`);
  if (failures.length) console.log(failures.map((entry) => `${entry.viewport} ${entry.route}: ${entry.failure ?? entry.status}`).join('\n'));
  assert.equal(failures.length, 0);
  assert.equal(notLocal.length, 0);
} finally {
  await browsers.close();
}
