import { mkdir, readFile, writeFile } from 'node:fs/promises';

const project = new URL('../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('audit/subpages/routes.json', project), 'utf8'));
const routes = manifest.routes.filter((entry) => entry.bytes).map(({ route }) => route);
const policy = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'",
  "worker-src 'self' blob:", "frame-src 'none'", "media-src 'none'", "object-src 'none'",
  "base-uri 'self'", "form-action 'none'",
].join('; ');

await writeFile(new URL('site/assets/public-paths.json', project), JSON.stringify(['/', ...routes], null, 2));

const config = JSON.stringify({ origin: manifest.origin, routes: ['/', ...routes] });
const additions = `<meta http-equiv="Content-Security-Policy" content="${policy}">
<link rel="stylesheet" href="/assets/public-page.css">
<script id="local-public-routes" type="application/json">${config}</script>
<script src="/assets/public-page.js"></script>`;

function localPage(source) {
  return source.replace(/(<head>\s*<meta\s+charSet="[^"]+"\s*\/?>)/i, `$1\n${additions}`);
}

for (const entry of manifest.routes.filter((route) => route.bytes)) {
  const target = new URL(`site${entry.route}index.html`, project);
  const html = localPage(await readFile(new URL(entry.snapshot, project), 'utf8'));
  if (!html.includes('id="local-public-routes"')) throw new Error(`Could not configure ${entry.route}`);
  await mkdir(new URL('./', target), { recursive: true });
  await writeFile(target, html);
}

console.log(`${routes.length} public subpages built into site/.`);
