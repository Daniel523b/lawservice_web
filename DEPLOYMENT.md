# Deployment — Hostinger Business Web Hosting

> Nothing has been deployed. The live site at https://lawservice.ae is unchanged.

## Why a static export

Every page is content that can be generated at build time, and the only interactive features (menus, contact form → WhatsApp, fee calculator, consent banner) run in the browser. No feature needs a server, so `output: 'export'` produces plain files in `out/` that any Apache/LiteSpeed host serves directly — including Hostinger's shared Business plan, without a Node.js process, memory limits or restarts to manage.

Things a static export cannot do, and how they are covered:

| Next.js feature | Replacement |
|---|---|
| `redirects()` / `headers()` in `next.config` | Generated into `out/.htaccess` by `scripts/postbuild.mjs` |
| Image optimisation API | Images pre-optimised to WebP at build (`scripts/optimize-images.mjs`) |
| Server Actions / API routes | Not needed. If a real form backend is added later, see "Changing to a Node.js deployment" |

## Build

Requirements: **Node.js 24 LTS** (≥ 22.12). The build machine needs internet access (Google Fonts are downloaded and self-hosted at build time).

```bash
npm ci
cp .env.example .env.local      # optional; defaults are the production values
npm run build                   # optimises images → next build → writes out/.htaccess
npm run preview                 # local preview of out/ on http://localhost:4173 (same redirects/headers)
npm run test:all                # lint, typecheck, unit, build, E2E
```

`NEXT_PUBLIC_SITE_URL` must be the final canonical origin (`https://lawservice.ae`, no trailing slash). It is baked into canonical URLs, hreflang, the sitemap and redirects. For a staging build use the staging origin, and keep staging out of search engines (password-protect it in hPanel).

## Upload (when approved)

1. **Back up the current site** (see Rollback) before changing anything.
2. In hPanel → File Manager (or SFTP), open `public_html/` of the domain.
3. Move the current files into a dated folder **outside** `public_html` (e.g. `~/backup-2026-11-20/`).
4. Upload the **contents** of `out/` (not the folder itself) into `public_html/`. Hidden files must be included: `.htaccess` and `_next/static/.htaccess`.
5. Confirm hPanel → SSL shows an active certificate and "Force HTTPS" (the `.htaccess` also redirects to HTTPS in one hop).
6. Run the post-deploy checks below.

Do not upload `legacy/`, `content/`, `scripts/` or anything outside `out/`.

## Post-deploy checks

```bash
curl -sI https://lawservice.ae/ | grep -iE "HTTP/|content-security|strict-transport|x-frame"
curl -sI https://lawservice.ae/about.html                 # 301 → https://lawservice.ae/about/
curl -sI https://lawservice.ae/services/service-1.html    # 301 → /services/corporate-business-law/
curl -sI http://www.lawservice.ae/team.html               # one 301 to https://lawservice.ae/team/
curl -sI https://lawservice.ae/en/services                # 301 → /en/services/
curl -sI https://lawservice.ae/nope/                      # 404
curl -sI https://lawservice.ae/.htaccess                  # 403
```

Then in a browser: switch languages on a service page, open the mobile menu, submit the contact form (WhatsApp opens with the drafted text), check the browser console has no CSP errors, and confirm GTM fires in Tag Assistant **after** accepting cookies.

Finally: submit `https://lawservice.ae/sitemap.xml` in Google Search Console and request indexing of `/` and `/en/`.

## Deployment checklist

- [ ] `content/LEGAL_REVIEW.md` reviewed and resolved by the firm
- [x] Email confirmed by the client: `Daniel@lawservice.ae` (2026-11-20)
- [x] Abu Dhabi: shown as "Abu Dhabi office" without a street address (client decision, 2026-11-20)
- [ ] `npm run test:all` green on Node 24
- [ ] Backup of current `public_html` taken and downloaded
- [ ] Upload contents of `out/` incl. hidden files
- [ ] Post-deploy `curl` checks pass
- [ ] GTM: GA4 tag + consent settings configured (see `ANALYTICS.md`)
- [ ] Search Console: sitemap submitted; monitor *Pages* report for 404s over 2–4 weeks

## Rollback

The site is just files, so rollback is a file swap:

1. In File Manager, move the new `public_html` contents into `~/release-<date>-failed/`.
2. Move the backed-up files from `~/backup-<date>/` back into `public_html/`.
3. Purge any Hostinger/LiteSpeed cache (hPanel → Cache Manager) and re-test.

Keep the previous `out/` build zipped with each release so any version can be restored the same way.

## Changing to a Node.js deployment (only if needed)

If the firm later wants a real form backend (email delivery, CRM), the app can run as a Node.js server instead: remove `output: 'export'`, move redirects/headers from `scripts/site-config.mjs` into `next.config.ts` (`redirects()`/`headers()`), add a Route Handler with server-side validation and rate limiting, and deploy on a Hostinger plan that supports Node.js applications (confirm availability and limits in hPanel for the specific plan). Until then, static hosting is simpler and safer.

## Option: Hostinger Node.js hosting (GitHub import)

Used when the site is deployed from hPanel's Node.js "import from GitHub" flow instead of plain `public_html` hosting.
The site is still a static export; a tiny dependency-free Node server (`npm start` = `scripts/serve-static.mjs --production`)
serves `out/` with the same 301 redirects, security headers (incl. HSTS), http → https and www → apex rules as `.htaccess`.

| Setting | Value |
|---|---|
| Branch | `main` (not `hostinger-deploy`) |
| Framework preset | Next.js (or Other) |
| Node version | 22.x or newer |
| Root directory | `./` |
| Build command | `npm run build` |
| Output directory | `.next` (Hostinger default; the server reads `out/`) |
| Start | Hostinger runs `npm start`, which runs the production server. For local preview use `npm run preview` |
| Environment variables | none required (defaults: `https://lawservice.ae`, `GTM-WFM6WJHS`); never set `NEXT_PUBLIC_GTM_ID` to an empty value — that disables GTM |

After deploying, check: `/` 200, `/en/` 200, `/about.html` → 301 `/about/`, `http://` and `www.` → 301 to `https://lawservice.ae/…`, `/.htaccess` 403, unknown URL → 404.

**Why it works with the Next.js preset:** Hostinger's preset renames `next.config.ts` to `<hash>.next.config.ts` and wraps it with `output: "standalone"`.
`scripts/host-config-guard.mjs` (prebuild) restores the original static-export config, and `scripts/postbuild.mjs` writes a self-contained
`.next/standalone/server.js` (static site + production server) — the file the preset starts. No settings need to be changed in hPanel.
