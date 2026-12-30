import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dependency } from './edge.mjs';

const { PNG } = dependency('pngjs');
const { default: pixelmatch } = dependency('pixelmatch');
const root = fileURLToPath(new URL('../audit/', import.meta.url));
const out = path.join(root, 'diff');
await mkdir(out, { recursive: true });

const regions = [
  ['Desktop navbar', 'desktop-closed', 0, 0, 1440, 88],
  ['Mobile navbar', 'mobile-closed', 0, 0, 390, 64],
  ['Desktop Trading', 'desktop-trading', 40, 8, 1360, 454],
  ['Desktop Platforms', 'desktop-platforms', 40, 8, 1360, 420],
  ['Desktop Pricing', 'desktop-pricing', 40, 8, 1360, 290],
  ['Desktop Accounts', 'desktop-accounts', 40, 8, 1360, 350],
  ['Desktop Support', 'desktop-support', 40, 8, 1360, 312],
  ['Desktop About', 'desktop-about', 40, 8, 1360, 332],
  ['Desktop languages', 'desktop-locale', 1070, 92, 330, 130],
  ['Mobile menu', 'mobile-menu', 0, 0, 390, 844],
  ['Mobile Trading', 'mobile-trading', 0, 0, 390, 844],
  ['Mobile languages', 'mobile-locale', 0, 0, 390, 844],
  ['Desktop hero', 'desktop-closed', 40, 108, 1360, 638],
  ['Mobile hero', 'mobile-closed', 44, 84, 302, 480],
  ['Desktop review strip', 'desktop-closed', 40, 762, 1360, 64],
  ['Mobile review strip', 'mobile-closed', 44, 580, 302, 104],
];

const components = [['features', 'Feature grid'], ['markets', 'Market tabs'], ['signup', 'Signup guide'], ['funding', 'Funding']];
const images = (name) => Promise.all(['source', 'local'].map(async (folder) => PNG.sync.read(await readFile(path.join(root, folder, `${name}.png`)))));
for (const [component, label] of components) {
  for (const [viewport, display] of [['desktop', 'Desktop'], ['mobile', 'Mobile']]) {
    const name = `${viewport}-${component}`;
    const [original, clone] = await images(name);
    regions.push([`${display} ${label.toLowerCase()}`, name, 0, 0, Math.min(original.width, clone.width), Math.min(original.height, clone.height)]);
  }
}

function crop(source, x, y, width, height) {
  const target = new PNG({ width, height });
  PNG.bitblt(source, target, x, y, width, height, 0, 0);
  return target;
}

const results = [];
for (const [region, name, x, y, width, height] of regions) {
  const [original, clone] = await images(name);
  const [reference, replica] = [original, clone].map((image) => crop(image, x, y, width, height));
  const diff = new PNG({ width, height });
  let different = 0;
  for (let byte = 0; byte < reference.data.length; byte += 4) {
    if (reference.data[byte] !== replica.data[byte] || reference.data[byte + 1] !== replica.data[byte + 1] || reference.data[byte + 2] !== replica.data[byte + 2]) different++;
  }
  const noticeable = pixelmatch(reference.data, replica.data, diff.data, width, height, { threshold: 0.1 });
  const pixels = width * height;
  results.push({ region, name, x, y, width, height, originalSize: [original.width, original.height], cloneSize: [clone.width, clone.height], pixels, different, noticeable, exactMatchPercent: 100 * (1 - different / pixels) });
  await writeFile(path.join(out, `${region.toLowerCase().replaceAll(' ', '-')}.png`), PNG.sync.write(diff));
}
await writeFile(path.join(root, 'pixel-comparison.json'), JSON.stringify(results, null, 2));
console.table(results.map(({ region, pixels, different, noticeable, exactMatchPercent }) => ({ region, pixels, different, noticeable, exact: `${exactMatchPercent.toFixed(3)}%` })));
