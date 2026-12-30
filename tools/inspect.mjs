import { readFile } from 'node:fs/promises';
import { openEdge } from './edge.mjs';

const read = (name) => readFile(new URL(`../audit/source/${name}`, import.meta.url), 'utf8');
const browser = await openEdge();
try {
  const page = await browser.newPage();
  const desktop = JSON.parse(await read('desktop.json'));
  const mobile = JSON.parse(await read('mobile.json'));
  const source = await page.evaluate(({ html, desktop, mobile }) => {
    const parse = (value) => new DOMParser().parseFromString(value, 'text/html');
    const nav = parse(mobile.html).querySelector('#mobile-navigation').firstElementChild;
    const css = (node) => [node?.tagName, node?.className, node?.children.length];
    const outline = (node, depth = 0) => depth > 6 ? [] : [...node.children].map((child) => ({
      tag: child.tagName, class: child.getAttribute('class'), role: child.getAttribute('aria-label'),
      href: child.getAttribute('href'), src: child.getAttribute('src'),
      text: child.childElementCount && depth < 6 ? undefined : child.textContent.trim().slice(0, 240),
      children: outline(child, depth + 1),
    }));
    const menus = [...nav.children].slice(0, 6).map((group) => {
      const name = group.querySelector('a');
      const body = group.querySelector('[id^="mobile-nav-panel-"] > div > div');
      return { label: name.textContent, href: name.getAttribute('href'), items: [...body.children].filter((node) => !node.classList.contains('hidden')).map((node) => ({ ...css(node), text: node.tagName === 'P' ? node.textContent : undefined, links: [...node.querySelectorAll('a')].map((link) => [link.textContent, link.getAttribute('href')]) })) };
    });
    const page = parse(html);
    const hero = page.querySelector('h1').closest('section') ?? page.querySelector('h1').parentElement.parentElement.parentElement.parentElement;
    const panels = Object.fromEntries(Object.entries(desktop.states ?? {}).filter(([, state]) => state.popup).map(([key, state]) => [key, outline(parse(state.popup).body)]));
    return { menus, actions: [...nav.children].slice(6).map((node) => node.outerHTML), panels, locale: desktop.states?.locale?.markup, heroAncestors: [hero, hero.parentElement, hero.parentElement.parentElement].map(css), hero: outline(hero) };
  }, { html: await read('home.html'), desktop, mobile });
  console.log(JSON.stringify(source, null, 2));
} finally {
  await browser.close();
}
