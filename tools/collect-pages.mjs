import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://www.zeromarkets.com';
const audit = path.join(root, 'audit', 'subpages');
const inventory = JSON.parse(await readFile(path.join(root, 'audit', 'inventory.json'), 'utf8'));
const included = [...new Set(inventory.routes)].filter((route) => route !== '/' && !/\/webtrader(?:-5)?-login\/$/.test(route));
const decoder = (value) => value.replaceAll('&amp;', '&').replaceAll('&#x27;', "'");

async function batch(items, width, run) {
  const results = [];
  for (let index = 0; index < items.length; index += width) {
    results.push(...await Promise.all(items.slice(index, index + width).map(run)));
  }
  return results;
}

function routeFile(route) {
  return path.join(audit, 'html', route.slice(1), 'index.html');
}

function publicLocation(relative, base) {
  try {
    const url = new URL(decoder(relative), base);
    if (url.origin === origin) return url;
  } catch { /* The source also includes template expressions and API URLs. */ }
  return null;
}

async function collect(route) {
  const url = new URL(route, origin);
  const file = routeFile(route);
  const item = { route, url: url.href, snapshot: path.relative(root, file).replaceAll('\\', '/') };
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(25000) });
    item.status = response.status;
    item.type = response.headers.get('content-type');
    if (!response.ok) {
      item.redirect = response.headers.get('location');
      return item;
    }
    const html = await response.text();
    if (!item.type?.startsWith('text/html') || !/<h1[\s>]/i.test(html)) {
      item.error = 'Public page markup missing';
      return item;
    }
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
    item.title = decoder(html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '');
    item.bytes = Buffer.byteLength(html);
    item.styles = [...new Set([...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)].map((match) => publicLocation(match[1], url)?.pathname).filter(Boolean))];
    item.scripts = [...new Set([...html.matchAll(/<script\s+src="([^"]+)"/g)].map((match) => publicLocation(match[1], url)?.pathname).filter(Boolean))];
    return item;
  } catch (error) {
    item.error = error.cause?.code ?? error.message;
    return item;
  }
}

const routes = await batch(included, 5, collect);
const excluded = inventory.routes.filter((route) => route !== '/' && !included.includes(route));
const assets = [...new Set(routes.flatMap((route) => [...(route.styles ?? []), ...(route.scripts ?? [])]))];
await writeFile(path.join(audit, 'routes.json'), JSON.stringify({ origin, excluded, routes, assets }, null, 2));
const failures = routes.filter((route) => !route.bytes);
console.log(`${routes.length - failures.length}/${routes.length} public subpage HTML documents collected. ${assets.length} styles and script paths discovered.`);
if (failures.length) console.log(JSON.stringify(failures, null, 2));
