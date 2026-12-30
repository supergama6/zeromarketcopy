import { readFile, writeFile } from 'node:fs/promises';
import { dependency } from './edge.mjs';

const { PNG } = dependency('pngjs');
const { default: pixelmatch } = dependency('pixelmatch');
const root = new URL('../audit/subpages/', import.meta.url);
const source = JSON.parse(await readFile(new URL('source/sample-routes.json', root), 'utf8'));
const local = JSON.parse(await readFile(new URL('local/all-routes.json', root), 'utf8'));
const report = [];

for (const item of source) {
  const { route, viewport } = item;
  const copy = local.find((entry) => entry.route === route && entry.viewport === viewport);
  if (!copy || item.failure || copy.failure) continue;
  const name = route === '/' ? 'home' : route.split('/').filter(Boolean).join('--');
  const captures = await Promise.all(['source', 'local'].map(async (kind) => (
    PNG.sync.read(await readFile(new URL(`${kind}/${viewport}-${name}.png`, root)))
  )));
  const [original, replica] = captures;
  const { width, height } = original;
  if (width !== replica.width || height !== replica.height) throw new Error(`Incompatible captures for ${route}`);
  const count = pixelmatch(original.data, replica.data, undefined, width, height, { threshold: 0.1 });
  report.push({ route, viewport, width, height, differingPixels: count, differentPercent: 100 * count / (width * height), sourcePageHeight: item.height, localPageHeight: copy.height, headingMatches: item.heading === copy.heading });
}

await writeFile(new URL('viewport-comparison.json', root), JSON.stringify(report, null, 2));
console.log(`${report.length} matched source and local viewport screenshots compared, including ${report.filter((row) => row.differingPixels === 0).length} with no differences at the perceptual threshold.`);
