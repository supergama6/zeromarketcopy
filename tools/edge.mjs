import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const bundledModules = process.env.CODEX_MCP_NODE_PATH
  ? path.join(path.dirname(process.env.CODEX_MCP_NODE_PATH), 'node_modules')
  : null;

export function dependency(name) {
  try {
    return require(name);
  } catch (error) {
    if (!bundledModules || error.code !== 'MODULE_NOT_FOUND') throw error;
    return require(path.join(bundledModules, name));
  }
}

export async function openEdge() {
  const { chromium } = dependency('playwright');
  try {
    return await chromium.launch({ channel: 'msedge', headless: true });
  } catch (error) {
    if (process.platform !== 'win32') throw error;
    return chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  }
}

export const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};

export async function openPage(browser, viewport, url) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'en-US', reducedMotion: 'reduce' });
  const errors = [];
  await context.route('**/*', (route) => {
    const { hostname } = new URL(route.request().url());
    const type = route.request().resourceType();
    if (type === 'media' || /\.(?:aac|m4a|mp3|mp4|ogg|wav|webm)(?:$|[?#])/i.test(route.request().url())) return route.abort();
    if (/googletagmanager\.com$|google-analytics\.com$|doubleclick\.net$|analytics\.google\.com$/i.test(hostname)) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.evaluate(() => document.fonts.ready);
  return { page, context, errors };
}
