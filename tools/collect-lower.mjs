import { mkdir, writeFile } from 'node:fs/promises';

const origin = 'https://www.zeromarkets.com';
const images = '/assets/images/';
const homepage = `${images}homepage/`;
const direct = {
  'app-background.png': `${homepage}download-app-background.png`,
  'app-background-mobile.png': `${homepage}mobile/download-app-gradient-background.png`,
  'apple-store.svg': `${homepage}download-app-apple-store.svg`,
  'google-play.svg': `${homepage}download-app-google-play.svg`,
  'plan-asterisk.svg': `${images}asterisk.svg`,
  'plan-check.svg': `${images}outline-check-circle.svg`,
  'arrow-back.svg': `${images}arrow-back.svg`,
  'arrow-forward.svg': `${images}arrow-forward.svg`,
  'arrow-border.png': `${homepage}arrow-border-bg.png`,
  'platform-arrow.svg': `${images}platforms/zero-app/icon-arrow-right.svg`,
  'chat-background.png': `${homepage}live-chat-languages.png`,
  'chat-headset.svg': `${homepage}live-chat-headset.svg`,
  'chat-send.svg': `${homepage}live-chat-send.svg`,
  'demo-background.png': `${homepage}demo-account-background.png`,
  'review-star.svg': `${images}star-filled.svg`,
  'resource-support.svg': `${images}support_agent.svg`,
  'resource-help.svg': `${images}help.svg`,
  'resource-news.svg': `${images}notification.svg`,
  'resource-arrow.svg': `${images}arrow-outward.svg`,
  'social-whatsapp.svg': `${images}Whatsapp.svg`,
  'social-youtube.svg': `${images}Youtube.svg`,
  ...Object.fromEntries(['zero', 'tradingview', 'mt5', 'mt4', 'blackarrow'].map((name) => [`platform-${name}.svg`, `${homepage}platforms/${name}.svg`])),
};
const optimize = (url, w) => `/_next/image?${new URLSearchParams({ url, w, q: 75 })}`;
const optimized = {
  'app-phone.webp': optimize('/_next/static/media/download-app-phone.0io_im1u14vva.png', 828),
  'app-phone-mobile.webp': optimize(`${homepage}mobile/download-app-phone-mockup.png`, 384),
  'social-instagram.webp': optimize(`${images}Instagram.png`, 32),
  'social-facebook.webp': optimize(`${images}Facebook.png`, 32),
  'social-x.webp': optimize(`${images}X.png`, 32),
};
const folder = new URL('../site/assets/home-lower/', import.meta.url);
await mkdir(folder, { recursive: true });
const entries = Object.entries({ ...direct, ...optimized });
const results = [];
for (let index = 0; index < entries.length; index += 5) {
  results.push(...await Promise.all(entries.slice(index, index + 5).map(async ([name, path]) => {
    const url = new URL(path, origin);
    const response = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { accept: 'image/webp,image/*,*/*;q=0.8' } });
    const type = response.headers.get('content-type');
    const result = { status: response.status, type, url: url.href, local: `site/assets/home-lower/${name}` };
    if (!response.ok || !type?.startsWith('image/')) return result;
    const body = Buffer.from(await response.arrayBuffer());
    await writeFile(new URL(name, folder), body);
    return { ...result, bytes: body.length };
  })));
}
await writeFile(new URL('../audit/source/lower-assets.json', import.meta.url), JSON.stringify(results, null, 2));
console.log(`${results.filter((entry) => entry.bytes).length}/${results.length} lower-homepage images collected.`);
const missing = results.filter((entry) => !entry.bytes);
if (missing.length) {
  console.error(missing);
  process.exitCode = 1;
}
