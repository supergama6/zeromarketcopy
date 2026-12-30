# ZERO Markets rebuild status

Audit date 2026-12-29. Source `https://www.zeromarkets.com/`. Local `http://127.0.0.1:4197/`. The direct collection inventoried 88 public sitemap URLs and recorded 97 successful files. Visual captures used independent Playwright Edge 159.0.4402.78 at 1440 × 900 and 390 × 844, device scale 1, en-US and reduced motion. Layout checks sampled nine widths from 320 through 1920. The navigation changed layout at 1280px and the local page stayed within the viewport at all nine widths.

| Component | Status | Measured result |
| --- | --- | --- |
| Default navbar | Done | 0 differing RGB pixels in both tested navbar crops. |
| Desktop navigation states | Done | Trading differed by 1 pixel of 617,440 with no perceptual differences at the configured threshold. The other five menus and locale chooser had 0 differing pixels in the measured crops. |
| Mobile navigation states | Done | 99.724–99.888% exact RGB agreement for the menu, Trading accordion and locale chooser. Small text and edge differences remain. |
| Hero and Trustpilot | Doing | Hero first slide at 99.913% desktop and 95.311% mobile. Trustpilot strip at 100% in both tested crops. Four slide controls passed. |
| Feature grid and app badge panel | Doing | Captured dimensions match, with residual background, phone artwork and antialiasing differences. |
| Explore Global CFD Markets | Doing | All seven tabs passed at desktop and mobile. Initial panel screenshots at 99.970% desktop and 95.913% mobile. |
| Getting started is simple | Doing | The three steps and official CTA passed. Initial screenshots at 99.991% desktop and 85.808% mobile. |
| Fund your account your way | Doing | The six logos decoded at both sizes and the desktop crop matched exactly. The mobile layout deliberately reflows the logos below the text to show all six without horizontal overflow. |
| Take the markets with you | Done | Desktop and mobile phone artwork and both official app store destinations are in place. |
| Trading plans tailored to you | Done | All three plans and the mobile selector work. Mobile cards fit inside the track to keep the prices and benefits readable. |
| Trade on your preferred platform | Done | Five platform cards, compare link, arrow and dot controls, keyboard navigation and drag scrolling. Mobile cards fit the track width. |
| Live chat and demo callout | Done | Conversation preview, official Live Support destination, and official account and demo destinations. The demo copy wraps within the mobile card. |
| Testimonials and support resources | Done | Six public testimonials with keyboard and pointer scrolling, commission note, and three informational support cards. |
| Footer | Done | Six navigation groups with 41 links, app badges, five social channels, legal documents, and all nine source disclosures. |
| Public subpages | Done | 83 source pages and the authored English homepage resolve locally, with mirrored English and Korean paths. See `subpages/status.md`. |

The independently rendered source exposes the desktop hero composition on the 390px homepage in the audit, where some hero copy is cropped. The mobile funding layout is an intentional difference. The local navigation adds keyboard focus and Escape handling. The carousel pauses on hover and focus and does not auto-advance under reduced motion. Account links go directly to the original account service and there are no local login, payment or identity forms. Source audit captures excluded tracking and media requests. Validation covers the recorded states and devices, with transition timing and other states outside the pixel comparison. No publish or Git commit was requested.

The lower-homepage audit ran in the same independent Edge environment. It compares eight section crops per viewport and checks that local imagery loads, the plans and platform carousels move, the review track scrolls, and the expected footer content and destinations exist. The 31 lower-homepage assets are recorded in `source/lower-assets.json`. The screenshot pairs, their geometry, and RGB differences are in `source/lower/`, `local/lower/`, and `lower-comparison.json`. The local chat illustration links to the official support service in place of the original on-page widget. The lower homepage retains measurable visual differences, including the mobile plan layout, reviews and footer typography.
