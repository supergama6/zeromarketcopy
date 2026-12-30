import { access, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const audit = path.join(root, 'audit', 'subpages');
const site = path.join(root, 'site');
const manifest = JSON.parse(await readFile(path.join(audit, 'routes.json'), 'utf8'));
const origin = manifest.origin;
const textAssets = /\.(?:css|js)$/i;
const allowed = /\.(?:css|js|avif|gif|ico|jpe?g|png|svg|webp|woff2?|ttf|otf|eot)$/i;
const queue = new Map();
const results = [];

function add(value, base) {
  try {
    const url = new URL(value.replaceAll('&amp;', '&'), base);
    if (url.origin !== origin) return;
    if (url.pathname === '/_next/image') {
      const source = url.searchParams.get('url');
      if (source) add(source, origin);
      return;
    }
    if (!/^\/(?:_next\/static\/|assets\/|favicon\.|cdn-cgi\/scripts\/5c5dd728\/cloudflare-static\/email-decode\.min\.js$)/.test(url.pathname) || !allowed.test(url.pathname)) return;
    queue.set(url.pathname, url.pathname);
  } catch {
    // Inline templates also contain tokens that are not URLs.
  }
}

function discover(markup, base) {
  const source = markup.replaceAll('\\/', '/').replaceAll('\\u0026', '&').replaceAll('&amp;', '&');
  const absolute = /\/(?:_next\/static\/|assets\/)[\w./@%()+-]+?\.(?:woff2?|ttf|otf|eot|avif|gif|ico|jpe?g|png|svg|webp|css|js)(?=[\s'"`<,;)&?#\\]|$)/gi;
  for (const match of source.matchAll(absolute)) add(match[0], base);
  for (const match of source.matchAll(/\/_next\/image\?url=([^&\s'"<>]+)/g)) add(`/_next/image?url=${match[1]}`, base);
  for (const match of source.matchAll(/\burl\(\s*["']?([^"')\s]+)["']?\s*\)/g)) add(match[1], base);
  for (const match of source.matchAll(/['"`](static\/(?:chunks|media)\/[^'"`]+\.(?:css|js|svg|png|webp))['"`]/g)) add(`/_next/${match[1]}`, base);
}

async function collectAsset(asset, attempts = 2) {
  const url = new URL(asset, origin);
  const file = path.resolve(site, `.${decodeURIComponent(url.pathname)}`);
  if (!file.startsWith(`${site}${path.sep}`)) return;
  const entry = { path: asset, url: url.href };
  results.push(entry);
  try {
    await access(file);
    entry.status = 200;
    entry.bytes = (await stat(file)).size;
    entry.cached = true;
  } catch {
    for (let count = 0; count < attempts; count++) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(22000) });
        entry.status = response.status;
        entry.type = response.headers.get('content-type');
        if (!response.ok || entry.type?.includes('text/html')) return;
        const data = Buffer.from(await response.arrayBuffer());
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, data);
        entry.bytes = data.length;
        delete entry.error;
        break;
      } catch (error) {
        entry.error = error.cause?.code ?? error.message;
      }
    }
  }
  if (entry.bytes && textAssets.test(asset)) discover(await readFile(file, 'utf8'), url);
}

for (const asset of manifest.assets) add(asset, origin);
add('/favicon.ico', origin);
add('/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js', origin);
for (const viewport of ['sample-routes.json', 'all-routes.json']) {
  try {
    const checks = JSON.parse(await readFile(path.join(audit, 'local', viewport), 'utf8'));
    for (const check of checks) for (const request of check.badRequests) add(request.url, origin);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
for (const route of manifest.routes.filter((entry) => entry.bytes)) {
  discover(await readFile(path.join(root, route.snapshot), 'utf8'), route.url);
}

const processed = new Set();
while (true) {
  const pending = [...queue.keys()].filter((asset) => !processed.has(asset));
  const executable = pending.filter((asset) => textAssets.test(asset));
  const assets = executable.length ? executable : pending;
  if (!assets.length) break;
  for (let index = 0; index < assets.length; index += 7) {
    const batch = assets.slice(index, index + 7);
    batch.forEach((asset) => processed.add(asset));
    await Promise.all(batch.map((asset) => collectAsset(asset)));
  }
  console.log(`${processed.size} assets examined, ${queue.size} discovered.`);
}

const failures = results.filter((entry) => !entry.bytes);
await writeFile(path.join(audit, 'assets.json'), JSON.stringify({ origin, assets: results, failures }, null, 2));
console.log(`${results.length - failures.length}/${results.length} unique files are cached locally.`);
if (failures.length) console.log(failures.slice(0, 18).map((entry) => `${entry.status ?? entry.error} ${entry.path}`).join('\n'));
