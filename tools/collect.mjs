import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://www.zeromarkets.com';
const evidence = path.join(root, 'audit', 'source');
const publicRoot = path.join(root, 'site');
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&#x27;', "'");
const read = (file) => readFile(path.join(evidence, file), 'utf8');
const homepage = await read('home.html');
const sitemap = await read('global-index.xml');
const urls = (html, pattern) => [...html.matchAll(pattern)].map((match) => decode(match[1]));
const publicUrls = (values) => [...new Map(values.flatMap((value) => {
  if (!value || value.startsWith('#')) return [];
  const url = new URL(value, origin);
  return url.origin === origin ? [[url.href, url]] : [];
})).values()];

const css = publicUrls(urls(homepage, /rel="stylesheet" href="([^"]+)"/g));
const scripts = publicUrls(urls(homepage, /<script src="([^"]+)"/g));
const references = publicUrls(urls(homepage, /\bhref="([^"]+)"/g));
const images = publicUrls(urls(homepage, /<img\b[^>]*?\bsrc="([^"]+)"/g));
const sitemaps = publicUrls(urls(sitemap, /<loc>([^<]+)<\/loc>/g));
const hero = publicUrls(urls(homepage, /((?:\/_next\/image\?url=%2Fassets%2Fimages%2Fhomepage%2Fhomepage-banner-\d+\.png)[^\s",]+)/g));
const manifest = [
  { url: origin + '/', localPath: 'audit/source/home.html', status: 200, type: 'text/html' },
  { url: origin + '/robots.txt', localPath: 'audit/source/robots.txt', status: 200, type: 'text/plain' },
  { url: origin + '/sitemaps/global-index.xml', localPath: 'audit/source/global-index.xml', status: 200, type: 'application/xml' },
];

async function save(url, folder, name) {
  const file = path.join(folder, name);
  const entry = { url: url.href, localPath: path.relative(root, file).replaceAll('\\', '/') };
  manifest.push(entry);
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(25000),
      redirect: 'follow',
      headers: url.pathname === '/_next/image' ? { accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8' } : undefined,
    });
    entry.status = response.status;
    entry.type = response.headers.get('content-type');
    if (response.url !== url.href) entry.redirect = response.url;
    if (!response.ok) return null;
    const buffer = Buffer.from(await response.arrayBuffer());
    entry.bytes = buffer.length;
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, buffer);
    return buffer;
  } catch (error) {
    entry.error = error.cause?.code ?? error.message;
    return null;
  }
}

async function batch(tasks, width = 5) {
  const results = [];
  for (let index = 0; index < tasks.length; index += width) {
    results.push(...await Promise.all(tasks.slice(index, index + width).map((task) => task())));
  }
  return results;
}

const sheets = await batch(css.map((url) => () => save(url, evidence, path.basename(url.pathname))));
await batch(scripts.map((url) => () => save(url, path.join(evidence, 'chunks'), path.basename(url.pathname))));
const sitemapFiles = await batch(sitemaps.map((url) => () => save(url, evidence, path.basename(url.pathname))));
const routes = publicUrls(sitemapFiles.flatMap((file) => file ? urls(file.toString(), /<loc>([^<]+)<\/loc>/g) : []));
const fonts = publicUrls(sheets.flatMap((sheet, index) => {
  if (!sheet) return [];
  return urls(sheet.toString(), /url\(["']?([^'"()\s]+\.(?:woff2?|ttf|otf))["']?\)/g)
    .map((value) => new URL(value, css[index]).href);
}));

const componentImages = publicUrls([
  '/assets/images/zeromarkets.svg', '/assets/images/united-states.svg', '/assets/images/south-korea.svg',
  '/assets/images/homepage/trustpilot/stars.svg', '/assets/images/homepage/trustpilot/logo.svg',
  '/assets/images/homepage/homepage-banner-carousel-btn-bg.png',
  '/assets/images/check-circle.svg', '/assets/images/homepage/square-1.png',
  '/assets/images/markets/overview/icon-currency-exchange.svg',
  '/assets/images/homepage/step-banner.png', '/assets/images/get-start/glow.png',
  '/assets/images/homepage/fund-account-bg.png',
  '/assets/images/get-start/register.svg', '/assets/images/get-start/savings.svg',
  '/assets/images/get-start/platform.svg', '/assets/images/get-start/rocket.svg',
  '/_next/image?url=%2Fassets%2Fimages%2Fhomepage%2Fheader-support-bg.png&w=640&q=75',
  '/_next/image?url=%2Fassets%2Fimages%2Fhomepage%2Fapple-store.png&w=256&q=75',
  '/_next/image?url=%2Fassets%2Fimages%2Fhomepage%2Fgoogle-play.png&w=256&q=75',
  '/_next/image?url=%2Fassets%2Fimages%2Fhomepage%2Fphone-1.png&w=256&q=75',
]);
await batch([...fonts, ...componentImages].map((url) => () => {
  const directory = fonts.includes(url) ? 'fonts' : 'images';
  const imageSource = url.searchParams.get('url');
  const name = imageSource ? `${path.basename(imageSource, '.png')}.webp` : path.basename(url.pathname);
  return save(url, path.join(publicRoot, 'assets', directory), name);
}));

await batch(hero.filter((url) => ['640', '1080', '1920'].includes(url.searchParams.get('w'))).map((url) => () => {
  const name = path.basename(url.searchParams.get('url'), '.png');
  return save(url, path.join(publicRoot, 'assets', 'hero'), `${name}-${url.searchParams.get('w')}.webp`);
}));

const marketAssets = ['forex', 'commodities', 'metals', 'indices', 'shares', 'cropto', 'etfs'];
await batch(marketAssets.flatMap((name) => [384, 640, 750].map((width) => () => {
  const url = new URL('/_next/image', origin);
  url.search = new URLSearchParams({ url: `/assets/images/markets/overview/${name}.png`, w: width, q: 75 });
  return save(url, path.join(publicRoot, 'assets', 'markets'), `${name}-${width}.webp`);
})));

const paymentAssets = ['google-pay', 'apple-pay', 'bank-transfer', 'visa', 'mastercard', 'neteller'];
await batch(paymentAssets.flatMap((name) => [96, 128].map((width) => () => {
  const url = new URL('/_next/image', origin);
  url.search = new URLSearchParams({ url: `/assets/images/homepage/fund-account-${name}-card.png`, w: width, q: 75 });
  return save(url, path.join(publicRoot, 'assets', 'payments'), `${name}-${width}.webp`);
})));

await writeFile(path.join(root, 'audit', 'inventory.json'), JSON.stringify({
  origin,
  collectedAt: new Date().toISOString(),
  siteType: 'Next.js server-rendered multi-page site with streamed HTML',
  routes: routes.map((url) => url.pathname),
  homeLinks: references.map((url) => url.href),
  sourceScripts: scripts.map((url) => url.href),
  homeImages: images.map((url) => url.href),
  files: manifest,
}, null, 2));
console.log(JSON.stringify({ routes: routes.length, homepageLinks: references.length, files: manifest.length, failures: manifest.filter((entry) => entry.status !== 200) }));
