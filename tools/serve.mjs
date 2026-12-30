import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const port = Number(process.argv[2] ?? 4197);
const types = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.otf': 'font/otf', '.eot': 'application/vnd.ms-fontobject', '.json': 'application/json; charset=utf-8',
};
const symbolCategories = new Set(['FOREX', 'COMMODITIES', 'METALS', 'INDICES', 'Share CFDs', 'CRYPTO', 'ETFS']);

function resolveLocal(pathname) {
  const candidate = path.resolve(root, `.${decodeURIComponent(pathname)}`);
  const relative = path.relative(root, candidate);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Outside preview root');
  return candidate;
}

async function imagePath(url) {
  const source = url.searchParams.get('url');
  const width = url.searchParams.get('w');
  const quality = url.searchParams.get('q') ?? '75';
  if (!source || !/^\/(?:assets\/|_next\/static\/media\/)/.test(source)) throw new Error('Missing local image');
  const original = resolveLocal(source);
  if (!types[path.extname(original).toLowerCase()]?.startsWith('image/')) throw new Error('Unsupported image type');
  if (/^\d{2,4}$/.test(width) && /^\d{1,3}$/.test(quality)) {
    const optimized = resolveLocal(`/_local-images/${width}-${quality}${source}.webp`);
    if (await stat(optimized).catch(() => null)) return optimized;
  }
  return original;
}

async function serveSymbolSnapshot(request, response) {
  const body = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1024) {
      response.writeHead(413);
      return response.end();
    }
    body.push(chunk);
  }
  let category;
  try {
    category = JSON.parse(Buffer.concat(body).toString()).category;
  } catch {
    response.writeHead(400);
    return response.end();
  }
  if (!symbolCategories.has(category)) {
    response.writeHead(400);
    return response.end();
  }
  const name = category.toLowerCase().replace(' ', '-');
  const file = resolveLocal(`/assets/public-data/symbols-${name}.json`);
  const information = await stat(file).catch(() => null);
  if (!information) {
    response.writeHead(503);
    return response.end();
  }
  response.writeHead(200, { 'Content-Type': types['.json'], 'Content-Length': information.size, 'Cache-Control': 'no-store' });
  return createReadStream(file).pipe(response);
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (request.method === 'POST' && url.pathname === '/_local-data/public-symbols') return await serveSymbolSnapshot(request, response);
    if (url.pathname === '/api/visitor-country') {
      response.writeHead(200, { 'Content-Type': types['.json'], 'Cache-Control': 'no-store' });
      return response.end('{"country":""}');
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end();
    }
    if (request.headers.rsc === '1' || url.searchParams.has('_rsc')) {
      response.writeHead(204, { 'Cache-Control': 'no-store' });
      return response.end();
    }
    const candidate = url.pathname === '/_next/image' ? await imagePath(url) : resolveLocal(url.pathname);
    const isDirectory = (await stat(candidate)).isDirectory();
    if (isDirectory && !url.pathname.endsWith('/')) {
      response.writeHead(308, { Location: `${url.pathname}/${url.search}` });
      return response.end();
    }
    const file = isDirectory ? path.join(candidate, 'index.html') : candidate;
    const { size } = await stat(file);
    const method = path.extname(file).toLowerCase();
    response.writeHead(200, { 'Content-Type': types[method] ?? 'application/octet-stream', 'Content-Length': size, 'Cache-Control': 'no-store' });
    if (request.method === 'HEAD') return response.end();
    return createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return response.end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
