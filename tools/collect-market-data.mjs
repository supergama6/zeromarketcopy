import { mkdir, writeFile } from 'node:fs/promises';

const categories = ['FOREX', 'COMMODITIES', 'METALS', 'INDICES', 'Share CFDs', 'CRYPTO', 'ETFS'];
const endpoint = 'https://trader-api.zeromarkets.org/public/api/offical-website-symbols';
const folder = new URL('../site/assets/public-data/', import.meta.url);
const collectedAt = new Date().toISOString();
await mkdir(folder, { recursive: true });

const results = await Promise.all(categories.map(async (category) => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ category }),
    signal: AbortSignal.timeout(18000),
  });
  if (!response.ok) return { category, status: response.status };
  const body = await response.json();
  const records = Array.isArray(body.data) ? body.data : body.data?.data;
  if (!Array.isArray(records)) return { category, status: response.status, error: 'Unexpected public symbol response' };
  const data = records.map(({ symbolName, symbolDescription, logoPath, params }) => ({
    symbolName,
    symbolDescription,
    logoPath: typeof logoPath === 'string' && logoPath.startsWith('/assets/') ? logoPath : '',
    params: (params ?? []).filter(({ paramName }) => /^(digits|bid|ask|spread)$/i.test(paramName))
      .map(({ paramName, paramValue, label }) => ({ paramName, paramValue, label })),
  }));
  const name = `symbols-${category.toLowerCase().replace(' ', '-')}.json`;
  await writeFile(new URL(name, folder), JSON.stringify({ code: 200, msg: '', data: { code: 200, msg: '', data } }));
  const quoteCount = data.filter(({ params }) => params.some(({ paramName }) => /^(bid|ask|spread)$/i.test(paramName))).length;
  return { category, status: response.status, count: data.length, quoteCount, file: name };
}));

const summary = { endpoint, collectedAt, categories: results };
await writeFile(new URL('symbols-index.json', folder), JSON.stringify(summary, null, 2));
await writeFile(new URL('../audit/subpages/market-data.json', import.meta.url), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(results));
if (results.some((item) => !item.file)) process.exitCode = 1;
