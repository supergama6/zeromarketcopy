# Zero Markets rebuild preflight

- Source https://www.zeromarkets.com/ (English at `/`, `en-US` browser locale). Public homepage, shared navigation, linked public page families and locale variants. External services remain outbound. Authenticated account, payment and private flows are excluded.
- First build the shared header, then work through the public homepage and route families. Site type expected to be CMS-backed and multi-page, to be confirmed by the inventory.
- Isolated project `zeromarkets-clone`. Preview root `site/` at `http://127.0.0.1:4197/`. Deployment base `/`.
- Direct HTTP collection precedes independent Playwright Edge. The installed Edge binary exists at `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`. Node transport and Playwright launch will be confirmed at runtime. Any access restrictions or transport failures will be recorded and respected.
- Audit desktop 1440 × 900 and mobile 390 × 844, then sample layout transitions. Match device scale 1 and reduced-motion settings. Keep network errors, font loading, cookies, widgets, and hero animation effects visible in the audit.
- Pixel equivalence is scoped to measured regions and states. The full visual acceptance decision depends on both collection stages and state coverage.
