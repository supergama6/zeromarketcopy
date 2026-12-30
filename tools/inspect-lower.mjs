import { readFile, writeFile } from 'node:fs/promises';
import { openEdge } from './edge.mjs';

const html = await readFile(new URL('../audit/source/home-live.html', import.meta.url), 'utf8');
const browser = await openEdge();
try {
  const page = await browser.newPage();
  const outline = await page.evaluate((html) => {
    const document = new DOMParser().parseFromString(html, 'text/html');
    const find = (text) => [...document.querySelectorAll('h2')].find((heading) => heading.textContent.trim() === text);
    const fund = find('Fund your account your way');
    const footer = document.querySelector('[aria-label="Footer navigation"]');
    const finalHeading = find('Trusted by our community');
    let shell = fund.parentElement;
    while (shell.parentElement && !shell.contains(finalHeading)) shell = shell.parentElement;
    const index = [...shell.children].findIndex((element) => element.contains(fund));
    const nodes = [...shell.children].slice(index);
    if (footer && !nodes.some((node) => node.contains(footer))) {
      let container = footer;
      while (container.parentElement && !container.parentElement.contains(shell)) container = container.parentElement;
      nodes.push(container);
    }
    const describe = (node) => {
      if (['SCRIPT', 'TEMPLATE', 'STYLE', 'NOSCRIPT'].includes(node.tagName)) return undefined;
      const attributes = ['class', 'role', 'id', 'style', 'href', 'src', 'alt', 'width', 'height', 'aria-label', 'aria-hidden', 'aria-pressed', 'aria-expanded']
        .map((name) => [name, node.getAttribute(name)]).filter(([, value]) => value);
      const tag = node.tagName.toLowerCase();
      return { tag, ...Object.fromEntries(attributes), text: [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.textContent.trim()).filter(Boolean).join(' '), children: tag === 'svg' ? [] : [...node.children].map(describe).filter(Boolean) };
    };
    return { nodes: nodes.map(describe).filter(Boolean) };
  }, html);
  await writeFile(new URL('../audit/source/lower-structure.json', import.meta.url), JSON.stringify(outline, null, 2));
  const brief = (item) => [item.tag, item.class, item.id, item.text, item.alt].filter(Boolean).join(' | ');
  for (const [index, section] of outline.nodes.entries()) {
    console.log(index, brief(section));
    const print = (item, depth) => {
      if (item.text || item.alt || ['button', 'nav', 'a', 'footer'].includes(item.tag)) console.log(`${'  '.repeat(Math.min(8, depth))}${brief(item)}${item.href ? ` → ${item.href}` : ''}`);
      item.children.forEach((child) => print(child, depth + 1));
    };
    print(section, 1);
  }
} finally {
  await browser.close();
}
