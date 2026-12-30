# ZERO Markets public-site rebuild

## Preview

Run these commands from the project directory.

```powershell
node tools/build.mjs
node tools/serve.mjs
```

Open [http://127.0.0.1:4197/](http://127.0.0.1:4197/). `site/` contains the English homepage and the English and Korean public pages. Use `tools/serve.mjs` for the full website because it serves local equivalents of the source image endpoint and instrument feed. The preview is bound to loopback.

The public navigation, footer, page tabs and language switcher use local page URLs. Log in, open account, WebTrader, payment flows, contact submissions, live chat and documents go to their official destinations. Tutorial videos open on YouTube, and the economic calendar links to the official page. The local instrument tables use the public symbol catalogue captured during collection. Intraday quotes remain available through the link to the official pricing page.

## Iteration workflow

1. Pick the next shared component or homepage section and record the source markup, assets, viewport geometry and interaction states.
2. Build the static HTML and the component's style and interaction code. Preserve the public destinations and match the source at its responsive transitions.
3. Capture the original and local page in independent Edge, compare the same settled states and run interaction checks. Fix observed discrepancies and recapture.
4. Record the measured coverage and remaining differences, then continue with the next section.

`tools/build.mjs` renders the complete homepage into `site/index.html` and imports the lower sections and footer from `tools/home-lower.mjs`. The lower homepage uses `site/assets/home-lower.css` and `site/assets/home-lower.js`. The live-chat buttons open the official Live Support page. The displayed conversation is the homepage example.

## Repeat the audit

```powershell
node tools/collect.mjs
node tools/capture.mjs
node tools/capture.mjs http://127.0.0.1:4197/ local
node tools/check.mjs --source
node tools/check.mjs
node tools/compare.mjs
node tools/collect-lower.mjs
node tools/check-lower.mjs --source
node tools/check-lower.mjs
node tools/compare-lower.mjs
```

To regenerate and check the public subpages after updating the direct collection:

```powershell
node tools/collect-pages.mjs
node tools/collect-site-assets.mjs
node tools/collect-market-data.mjs
node tools/build-pages.mjs
node tools/build.mjs
node tools/audit-pages.mjs --source
node tools/audit-pages.mjs --all
node tools/check-page-links.mjs
node tools/compare-pages.mjs
```

The tools use Playwright, pngjs and pixelmatch, resolving them from locally installed packages or the Codex desktop runtime. The source steps need public internet access. See `audit/inventory.json`, `audit/pixel-comparison.json` and each browser's `checks.json` for results. `audit/diff/` contains image differences. Raw RGB equality applies only to each recorded region and state.

Lower-homepage section captures, rendered geometry, full local homepage screenshots and pixel comparisons are under `audit/source/lower/`, `audit/local/lower/`, and `audit/lower-comparison.json`. The current visual differences and intentional narrow-screen changes are listed in `audit/status.md`.
