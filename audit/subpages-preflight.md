# Public subpages preflight

Source `https://www.zeromarkets.com/`. Preview `http://127.0.0.1:4197/` under the existing isolated `site/` directory. Public sitemap entries include English and Korean landing pages, trading instruments, platforms and tools, pricing, accounts, support, education and company information. The existing English homepage is authored locally. WebTrader sign-in pages, account credentials, payment and private services stay at their official destinations. Public account descriptions, deposit instructions and withdrawal instructions are in scope.

The multi-page site uses streamed Next.js markup and client-side interactions. Collect public HTML and assets first, then compare independent Edge source and local renders at 1440 × 900 and 390 × 844. Test all published route URLs and internal links. Browser audits block analytics, media and embedded third-party service traffic. The result will record any interactive data or destinations that depend on the source service.
