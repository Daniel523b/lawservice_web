# Performance Report

**Measured:** 2026-11-20 with Lighthouse 13.6.0 (`npm run lighthouse`), against the production static export served locally by `scripts/serve-static.mjs` (gzip on, same headers as production).
**Conditions:** Windows 10 workstation, Chromium 158 headless; Lighthouse default mobile profile (simulated slow 4G, 4× CPU slowdown) and desktop profile. GTM was blocked so scores reflect the site itself (GTM loads at browser idle and is consent-gated). Real-world numbers on Hostinger will differ (network latency, LiteSpeed caching); re-measure after deployment with PageSpeed Insights.

## Results (final build)

| Page | Mobile perf | LCP | CLS | TBT | Desktop perf | A11y | Best pr. | SEO |
|---|---|---|---|---|---|---|---|---|
| `/` (Arabic home) | **82** | 4.3 s | 0 | 220 ms | 99 | 100 | 100 | 100 |
| `/en/` | 93 | 3.2 s | 0 | 90 ms | 100 | 100 | 100 | 100 |
| `/services/` | **86** | 4.1 s | 0 | 130 ms | 100 | 100 | 100 | 100 |
| `/en/services/corporate-business-law/` | 97 | 2.6 s | 0 | 90 ms | 100 | 100 | 100 | 100 |
| `/attestation-services/` | 93 | 3.2 s | 0 | 110 ms | 99 | 100 | 100 | 100 |
| `/en/contact/` | 99 | 0.9 s | 0 | 120 ms | 99 | 100 | 100 | 100 |

Targets: mobile ≥ 90 → met on 4 of 6 pages; desktop ≥ 95, accessibility/best practices/SEO ≥ 95 → met on all.

## What was optimised

| Area | Legacy | Now |
|---|---|---|
| Images | 57 MB of originals; three 6 MB PNGs | 5.5 MB total responsive WebP; largest portrait 41 KB; width/height on every image (CLS 0) |
| Fonts | Render-blocking Google Fonts CSS, 7 weights | Self-hosted via `next/font`, 3 Tajawal weights (~10 KB each), `display: optional` (no late swap) |
| Icons | Font Awesome loaded twice (~200 KB CSS + fonts) | Inline SVG |
| JavaScript | jQuery-style handlers, 4× duplicated listeners | ~158 KB gz total (Next/React runtime); server components by default; mobile menu contents rendered only when opened |
| Third parties | GTM in `<head>` | GTM at idle, consent-gated |
| Hero | 3-slide autoplay carousel | Static hero; mobile image 38 KB, preloaded with `fetchpriority=high` |
| Layout shift | Unsized images, font swap | CLS 0 on all measured pages |

## Remaining bottlenecks (mobile)

- **Arabic home and services index (LCP 4.1–4.3 s simulated):** the LCP element is an image (hero on `/`, first service card on `/services/`). Lighthouse's breakdown shows only ~30 ms of load delay and ~530 ms of render delay — the rest is the simulated slow-4G/4× CPU model contending with the ~158 KB framework JavaScript. Further options, each with a trade-off: drop the hero photo on mobile (brand impact), or reduce framework JS by moving the desktop mega-menu to CSS-only (larger refactor).
- **Framework JavaScript:** the Next.js/React runtime is the main fixed cost on every page; it cannot be removed in a static Next.js export.
- Measured locally, not on Hostinger; TBT on this machine varied ±150 ms between runs.

Reproduce: `npm run build && npm start`, then in another terminal `npm run lighthouse` → `reports/lighthouse-summary.json` and HTML reports in `reports/lighthouse/`.
