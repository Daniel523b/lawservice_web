# Migration Plan

## Goals
Move the 73-page static site to a maintainable, bilingual Next.js (App Router) codebase **without losing content or URLs**, fix the defects in `AUDIT_REPORT.md`, and stay deployable on Hostinger Business Web Hosting.

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Framework | Next.js 16.4.6, React 19.3, TypeScript (strict), Tailwind CSS 4 | Current stable releases, all published ≥ 1 week before install |
| Rendering | **Static export** (`output: 'export'`) | Every page is content; no feature needs a server (forms hand off to WhatsApp). Works on any Hostinger plan (Apache/LiteSpeed), no Node process to manage |
| Localisation | Arabic at `/`, English at `/en/`; same slug in both languages | URL-based, crawlable, simple language switching (`/x/` ↔ `/en/x/`) |
| `<html lang dir>` | Two root layouts: `app/(ar)/layout.tsx` and `app/(en)/en/layout.tsx` | Server-rendered `lang`/`dir`, no client-side flip |
| 404 | `app/global-not-found.tsx` (bilingual) | Documented approach for multiple root layouts |
| URLs | Clean, descriptive, trailing slash (`/services/corporate-business-law/`) | Static export writes `…/index.html`, which Apache serves natively |
| Redirects | 301 for all 73 legacy URLs, generated into `out/.htaccess` from `content/legacy-redirects.json` | `next.config` redirects are not available in static export |
| Security headers | Generated into `.htaccess` | `next.config` headers are not available in static export |
| Images | Pre-optimised at build (`sharp` → responsive WebP), served via a small `<ResponsiveImage>` component with fixed dimensions | `next/image` default loader is not available in static export |
| Content | Markdown files in `content/{ar,en}/…` rendered by a tiny, HTML-free Markdown renderer | Editors can update text without touching React; no `dangerouslySetInnerHTML` |
| Icons | Inline SVG components | Removes 2× Font Awesome |
| Fonts | `next/font` (self-hosted Tajawal) | No render-blocking third-party CSS |
| Forms | Client-side validated form that opens WhatsApp with a drafted message and says so | No backend/provider exists; we must not pretend an enquiry was "sent" |
| Analytics | GTM `GTM-WFM6WJHS` on every page, loaded after interaction/idle, Consent Mode v2 defaults set to *denied* | One container, no duplication; respects consent |

## Phases
1. **Audit** — this document set.
2. **Snapshot** — all 173 original files copied to `legacy/` (SHA-1 verified) before anything else changed. `legacy/` is never published (it is outside `public/` and `out/`).
3. **Content extraction** — `scripts/extract-legacy.mjs` converts the legacy pages to Markdown; leaked editor notes and placeholder headings removed; reviewed by hand.
4. **Translation** — every page translated to professional legal English in `content/en/…`; open legal-terminology questions in `content/LEGAL_REVIEW.md`.
5. **Application** — components, routes, metadata, structured data, sitemap/robots, redirects, headers.
6. **Testing** — ESLint, `tsc`, Vitest (content/route/redirect integrity), Playwright (routing, i18n, menus, forms, responsive, axe), Lighthouse.
7. **Deployment readiness** — `DEPLOYMENT.md` (build, upload, rollback). No deployment performed.

## What is intentionally *not* migrated
| Item | Reason |
|---|---|
| 20-second auto popup | Intrusive; replaced by persistent, non-blocking CTAs |
| Stats counters & testimonials | Unverified claims (see audit §3.2). Restorable once verified |
| Article placeholder cards (`article2–6`) | Never existed |
| Hero auto-rotating slider | Three H1s and an autoplay carousel; replaced by one static hero (slogan lines kept as supporting text) |
| PowerShell/Node maintenance scripts | Tooling for the old site; kept in `legacy/` |
