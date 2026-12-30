import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dependency } from './edge.mjs';

const { PNG } = dependency('pngjs');
const { default: pixelmatch } = dependency('pixelmatch');
const audit = new URL('../audit/', import.meta.url);
const diffDirectory = new URL('diff/lower/', audit);
await mkdir(diffDirectory, { recursive: true });

const sections = ['app', 'plans', 'platforms', 'chat', 'demo', 'reviews', 'resources', 'footer'];
const results = [];
for (const viewport of ['desktop', 'mobile']) {
  for (const section of sections) {
    const filename = `${viewport}-${section}.png`;
    const [source, local] = await Promise.all(['source', 'local'].map(async (kind) => (
      PNG.sync.read(await readFile(new URL(`${kind}/lower/${filename}`, audit)))
    )));
    const width = Math.min(source.width, local.width);
    const height = Math.min(source.height, local.height);
    const originals = [source, local].map((screenshot) => {
      const crop = new PNG({ width, height });
      PNG.bitblt(screenshot, crop, 0, 0, width, height, 0, 0);
      return crop;
    });
    const diff = new PNG({ width, height });
    const perceptualDifference = pixelmatch(originals[0].data, originals[1].data, diff.data, width, height, { threshold: 0.1 });
    let rawDifference = 0;
    for (let index = 0; index < originals[0].data.length; index += 4) {
      const left = originals[0].data;
      const right = originals[1].data;
      if (left[index] !== right[index] || left[index + 1] !== right[index + 1] || left[index + 2] !== right[index + 2]) rawDifference++;
    }
    results.push({ viewport, section, source: [source.width, source.height], local: [local.width, local.height], compared: width * height, rawDifference, perceptualDifference });
    await writeFile(new URL(filename, diffDirectory), PNG.sync.write(diff));
  }
}
await writeFile(new URL('lower-comparison.json', audit), JSON.stringify(results, null, 2));
console.table(results.map((row) => ({
  viewport: row.viewport, section: row.section, source: row.source.join('×'), local: row.local.join('×'),
  'Raw difference': `${(100 * row.rawDifference / row.compared).toFixed(2)}%`,
  'Perceptual difference': `${(100 * row.perceptualDifference / row.compared).toFixed(2)}%`,
})));
