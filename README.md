# lawservice.ae — Jasem Alhammadi Advocates & Legal Consultants

Bilingual (Arabic / English) website for a Dubai law firm, built with Next.js 16 (App Router), React 19, TypeScript (strict) and Tailwind CSS 4, exported as static files for Hostinger.

- Arabic (default, RTL): `/` · English (LTR): `/en/`
- 74 pages per language: home, about, team, services index + 53 service pages, 8 content pages (attestation fee list, private notary, legal drafting, trademark, trademark monitoring, global partners, internal training, terms), contact, 2 articles, 4 news items, plus listing pages.

## Quick start

Requires **Node.js 24 LTS** (≥ 22.12; Node 20 is end-of-life and current tooling no longer supports it). An `.nvmrc` is included.

```bash
npm ci
npm run dev          # http://localhost:3000 (development)
npm run build        # production static export → out/ (+ out/.htaccess)
npm run preview      # serve out/ like production on http://localhost:4173
```

| Script | What it does |
|---|---|
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest unit + content-integrity tests |
| `npm run test:e2e` | Playwright against the built site (run `npm run build` first; `npx playwright install chromium` once) |
| `npm run test:all` | All of the above in order |
| `npm run images` | Re-generate optimised WebP images (runs automatically before `build`) |
| `npm run lighthouse` | Lighthouse mobile + desktop against `npm run preview` → `reports/` |

## Project structure

```text
app/
  (ar)/…              Arabic routes (root layout: <html lang="ar" dir="rtl">)
  (en)/en/…           English routes (root layout: <html lang="en" dir="ltr">)
  global-not-found.tsx bilingual 404 · sitemap.ts · robots.ts · globals.css
views/                page implementations shared by both languages
components/           header, footer, nav, cards, Prose (Markdown), FAQ, contact form, calculator…
content/
  ar/ en/             page content as Markdown (services, pages, articles, news)
  services.json       53 services: slug, category, titles, legacy image
  posts.json pages.json team.json attestation.json home.ts
  legacy-redirects.json  old .html URL → new URL (73 entries)
  LEGAL_REVIEW.md     items the firm must review before launch
lib/                  site config (contact details), i18n strings, routing, SEO, schema.org, analytics
scripts/              image optimiser, postbuild (.htaccess), static preview server, Lighthouse, migration tools
legacy/               untouched snapshot of the original site (never deployed)
tests/unit tests/e2e
```

## Editing content

- **Text** lives in `content/<ar|en>/<collection>/<slug>.md`. Supported Markdown: `##`/`###` headings, paragraphs, `-` and `1.` lists, `**bold**`, `[link](/path/)`, and FAQ blocks:
  ```
  :::faq
  Q: Question?
  A: Answer.
  :::
  ```
  Raw HTML is deliberately not supported. Every page must exist in both languages (tests enforce this, and that English files contain no Arabic).
- **Contact details** (phone, WhatsApp, email, addresses, social links): `lib/site.ts` only.
- **Services**: add an entry to `content/services.json` + two Markdown files + an image job (automatic from `legacyImage`), then build.
- **UI strings** (buttons, form labels, validation messages): `lib/i18n.ts`.
- **Photos**: real CC0 photos live in `photos/` and override the legacy AI images (see `photos/README.md` for file names; sources in `photos/CREDITS.md`). Several photos per service category (`_disputes.jpg`, `_disputes-2.jpg`, …) rotate across its services. After adding photos run `npm run images -- --force`. Team portraits are still the legacy ones and should be replaced with real photos of the team.
- **Redirects & security headers**: `scripts/site-config.mjs` and `content/legacy-redirects.json`.

## Documentation

| File | Contents |
|---|---|
| `AUDIT_REPORT.md` | Audit of the legacy site (verified issues, route inventory) |
| `MIGRATION_PLAN.md` | Architecture decisions and what was intentionally not migrated |
| `URL_MAPPING.md` | Every legacy URL and its new Arabic/English URL |
| `SECURITY_REPORT.md` | Findings, headers/CSP, remaining risks |
| `PERFORMANCE_REPORT.md` | Lighthouse results and conditions |
| `ANALYTICS.md` | GTM, consent, events, GA4/Ads/Search Console setup |
| `DEPLOYMENT.md` | Build, upload, checks, rollback |
| `content/LEGAL_REVIEW.md` | Claims, legal citations and translations needing the firm's review |
