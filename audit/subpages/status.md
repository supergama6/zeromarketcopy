# Public subpage audit

The local preview serves 84 pages at `http://127.0.0.1:4197/`. This includes the authored English homepage, 41 English subpages and 42 Korean pages. The 83 collected pages render from their original public page markup with local styles, assets, links and browser code. Four sitemap paths that open WebTrader sign-in stay at the official destinations. See `routes.json` for the exact paths and `assets.json` for the 742 cached files.

| Check | Result |
| --- | --- |
| Direct browser load | 84/84 at 1440 × 900 and 84/84 at 390 × 844 |
| Linked public pages | No known public page links remaining on the official origin, excluding explicitly marked service buttons |
| Browser requests | No HTTP error responses from the local origin in the final pass |
| Horizontal layout | Document did not exceed viewport width in the final pass |
| Representative screenshot comparison | 32 paired desktop or mobile viewport screenshots, with 13 pairs below the perceptual difference threshold |
| Interactive navigation | Desktop homepage, market page, footer, platform page, Korean switch and English return. Mobile drawer, account page, company page and homepage return. |
| Interactive content | FAQ answer expansion, local instrument search and category switching, calendar and tutorial destinations |

Live market ticker and prices are available through the official pricing link. The local public instrument catalogue contains 532 symbols in seven categories and the source catalogue did not supply live bid, ask or spread values. The economic calendar opens on the original site, tutorials open on YouTube, and forms, support, payment and authentication actions use the official services. The English contact page and Korean calendar showed recoverable React hydration messages in the browser audit. They rendered successfully and retained their official service destinations. Mobile sections that overflowed on the original site are constrained to the preview width. Screenshot differences and viewports are listed in `viewport-comparison.json`.
