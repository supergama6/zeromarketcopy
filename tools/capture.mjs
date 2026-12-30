import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { openEdge, openPage, viewports } from './edge.mjs';

const origin = process.argv[2] ?? 'https://www.zeromarkets.com/';
const label = process.argv[3] ?? 'source';
const folder = fileURLToPath(new URL(`../audit/${label}/`, import.meta.url));
await mkdir(folder, { recursive: true });
const browser = await openEdge();

async function capture(name, viewport) {
  const { page, context, errors } = await openPage(browser, viewport, origin);
  try {
    const mobileToggle = page.getByRole('button', { name: 'Open menu', exact: true });
    await page.locator('img[alt="zeromarkets"]').first().waitFor({ state: 'attached' });
    await page.waitForFunction(() => [...document.querySelectorAll('img[alt="zeromarkets"]')].some((image) => {
      const rect = image.getBoundingClientRect();
      return rect.width && rect.top < 100 && image.complete && image.naturalWidth;
    }), undefined, { timeout: 7000 }).catch(() => {});
    const source = await page.evaluate(() => {
      const mobile = document.querySelector('#mobile-navigation');
      const desktop = [...document.querySelectorAll('img[alt="zeromarkets"]')].find((image) => image.width === 120) ?? document.querySelectorAll('img[alt="zeromarkets"]')[1];
      const container = desktop?.closest('a')?.parentElement?.parentElement;
      const rect = (element) => {
        const s = getComputedStyle(element);
        return { rect: element.getBoundingClientRect().toJSON(), color: s.color, background: s.backgroundColor, font: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight, border: s.border, radius: s.borderRadius, shadow: s.boxShadow, transition: s.transition, position: s.position };
      };
      const shell = mobile?.parentElement?.parentElement;
      return {
        title: document.title,
        html: shell?.outerHTML,
        ancestors: [container, container?.parentElement, shell, shell?.parentElement].filter(Boolean).map((node) => ({ name: node.tagName, className: node.className, ...rect(node) })),
        elements: [...(shell?.querySelectorAll('button, a, img') ?? [])].filter((node) => node.getBoundingClientRect().width).slice(0, 60).map((node) => ({ name: node.tagName, text: node.innerText || node.getAttribute('aria-label') || node.alt || '', className: node.className, href: node.getAttribute('href'), ...rect(node) })),
        headings: [...document.querySelectorAll('h1,h2')].map((node) => ({ text: node.innerText, ...rect(node) })),
        width: document.documentElement.scrollWidth,
        y: scrollY,
      };
    });
    await page.screenshot({ path: path.join(folder, `${name}-closed.png`), animations: 'disabled' });
    await writeFile(path.join(folder, `${name}.json`), JSON.stringify({ ...source, errors, edge: browser.version() }, null, 2));
    const states = {};
    const firstSlide = page.getByRole('button', { name: 'Trade Forex and CFDs Across Global Markets', exact: true });
    const resetSlide = async () => {
      if (await firstSlide.count()) {
        await firstSlide.click();
        await firstSlide.and(page.locator('[aria-pressed="true"]')).waitFor({ state: 'visible', timeout: 5000 });
        if (origin.startsWith('https:')) await page.waitForTimeout(450);
      }
    };
    const take = async (state, locator) => {
      if (locator) await locator.waitFor({ state: 'visible', timeout: 5000 });
      if (state === 'support') {
        const card = page.locator('img[alt="Support"], .site-nav__promotion img').filter({ visible: true }).first();
        if (await card.count()) {
          await card.evaluate((image) => {
            image.loading = 'eager';
            return Promise.race([image.decode(), new Promise((resolve) => setTimeout(resolve, 3000))]);
          }).catch(() => {});
        }
      }
      if (state === 'locale') {
        await page.waitForFunction(() => {
          const option = [...document.querySelectorAll('[lang="ko"], img[alt="한국어"]')].find((node) => {
            const rect = node.getBoundingClientRect();
            return rect.height && rect.top < innerHeight;
          });
          if (!option) return false;
          for (let node = option; node; node = node.parentElement) {
            if (Number(getComputedStyle(node).opacity) < 1) return false;
          }
          return true;
        }, undefined, { timeout: 3000 }).catch(() => {});
        await page.locator('img[src$="united-states.svg"], img[src$="south-korea.svg"]').filter({ visible: true }).evaluateAll((flags) => Promise.all(flags.map((image) => {
          image.loading = 'eager';
          return Promise.race([image.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
        })));
      }
      await page.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const finite = document.getAnimations().filter((animation) => animation.effect.getTiming().iterations !== Infinity);
        await Promise.race([
          Promise.allSettled(finite.map((animation) => animation.finished)),
          new Promise((resolve) => setTimeout(resolve, 450)),
        ]);
      });
      await page.screenshot({ path: path.join(folder, `${name}-${state}.png`), animations: 'disabled' });
      states[state] = await page.evaluate(() => {
        const list = document.querySelector('#mobile-navigation');
        const desktop = [...document.querySelectorAll('img[alt="zeromarkets"]')].find((image) => image.width === 132);
        const desktopRoot = desktop?.closest('a')?.parentElement?.parentElement;
        const popup = desktopRoot?.querySelector('[style*="backdrop-filter"],.site-nav__mega');
        return {
          expanded: [...document.querySelectorAll('[aria-expanded="true"]')].map((node) => ({ text: node.innerText || node.getAttribute('aria-label'), control: node.getAttribute('aria-controls') })),
          popup: popup?.outerHTML,
          mobile: list?.innerHTML,
        };
      });
    };
    if (name === 'mobile') {
      await mobileToggle.click();
      await take('menu', page.locator('#mobile-navigation'));
      const trading = page.locator('#mobile-navigation').getByRole('button', { name: 'Trading', exact: true });
      await trading.click();
      await take('trading', page.locator('#mobile-navigation').getByRole('link', { name: 'Forex', exact: true }));
      states.openMarkup = await page.locator('#mobile-navigation').evaluate((node) => node.parentElement.parentElement.outerHTML);
      const language = page.locator('#mobile-navigation').getByText('English', { exact: true }).first();
      await trading.click();
      if (await language.count()) {
        await language.click();
        await take('locale');
      }
    } else {
      const navText = page.getByText('Trading', { exact: true }).filter({ visible: true });
      await resetSlide();
      await navText.first().hover();
      await take('trading', page.getByText('Forex', { exact: true }).filter({ visible: true }).first());
      states.openMarkup = await navText.first().evaluate((node) => node.closest('button, a').parentElement.parentElement.innerHTML);
      for (const [menu, state] of [['Platforms & Tools', 'platforms'], ['Pricing', 'pricing'], ['Accounts', 'accounts'], ['Support', 'support'], ['About', 'about']]) {
        const trigger = page.getByText(menu, { exact: true }).filter({ visible: true }).first();
        if (await trigger.count() && (await trigger.boundingBox()).y < 120) {
          await resetSlide();
          await trigger.hover();
          await take(state);
        }
      }
      await page.mouse.move(0, 160);
      const locale = page.getByText('EN', { exact: true }).filter({ visible: true }).first();
      if (await locale.count()) {
        await resetSlide();
        await locale.hover();
        if (!await page.getByText('English', { exact: true }).filter({ visible: true }).count()) await locale.click();
        await take('locale');
        states.locale.markup = await locale.evaluate((node) => node.closest('button, div').parentElement.outerHTML);
      }
    }
    await writeFile(path.join(folder, `${name}.json`), JSON.stringify({ ...source, states, errors, edge: browser.version() }, null, 2));
    console.log(`${name} ${source.width}px, ${Object.keys(states).join(', ')}, ${errors.length} logged errors`);
  } finally {
    await context.close();
  }
}

try {
  for (const [name, viewport] of Object.entries(viewports)) await capture(name, viewport);
} finally {
  await browser.close();
}
