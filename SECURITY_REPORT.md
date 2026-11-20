# Security Report

**Date:** 2026-11-20 · **Scope:** this repository (Next.js static export) and its generated `out/.htaccess`. The live site and Hostinger account were not touched.

## Summary

The site is a static export: there is no server-side code, database, authentication, file upload or API route at runtime. That removes most server-side attack surface. The remaining risks are in the browser (XSS, clickjacking, third-party scripts), in the hosting configuration, and in how enquiries are handled. No secrets are used.

## Findings and resolutions

| # | Area | Finding (legacy site) | Resolution |
|---|---|---|---|
| 1 | Dependencies | No package manager; Font Awesome loaded twice from CDN plus a bogus `<script src="https://fontawesome.com">` | 3 runtime dependencies (`next`, `react`, `react-dom`), exact versions, all ≥ 1 week old at install. `npm audit`: **0 vulnerabilities** (all and `--omit=dev`). No CDN scripts; icons are inline SVG |
| 2 | Supply chain | — | `save-exact` + `engine-strict` in `.npmrc`; `package-lock.json` committed; `overrides` pins `playwright-core@1.65.0` (a transitive dependency had pulled a 1-day-old release) |
| 3 | XSS | Inline `onclick`/`onsubmit`/`onerror`; global TreeWalker rewriting text nodes | No inline handlers. Content is Markdown rendered by a restricted parser into React elements — raw HTML is never interpreted. Only `/`, `#`, `https:`, `tel:` and `mailto:` links are rendered (tested). The single `dangerouslySetInnerHTML` is JSON-LD built from static data and escaped so `</script>` cannot break out (unit-tested). ESLint `react/no-danger` is an error elsewhere |
| 4 | Clickjacking | None | `X-Frame-Options: SAMEORIGIN` + CSP `frame-ancestors 'self'` |
| 5 | Security headers | None | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, HSTS (1 year) — generated into `.htaccess` from `scripts/site-config.mjs` and checked by E2E tests |
| 6 | External links | 73 pages with `target="_blank"` and no `rel` | All external `_blank` links use `rel="noopener noreferrer"` (E2E crawl asserts this on every page) |
| 7 | Open redirects | — | Redirects are a fixed list; no user-controlled redirect targets exist |
| 8 | Forms | Every form silently converted to WhatsApp; double submission on home page | One validated form component. Input is length-limited, control and bidi-override characters stripped (prevents spoofed WhatsApp text), phone normalised. No data is stored or sent anywhere except the WhatsApp draft the visitor chooses to send. The UI states this explicitly |
| 9 | Privacy / analytics | GTM on 2 pages, no consent | Google Consent Mode v2 with **all storage denied by default**; banner records the choice. `trackEvent()` drops any parameter whose name looks like personal data; E2E test asserts enquiry text never reaches `dataLayer` |
| 10 | Information disclosure | Leaked internal editor notes; PowerShell/maintenance scripts and a `.docx` in the web root | Notes removed (test guards against regressions). `legacy/`, scripts and documents are outside `out/`; `postbuild` fails the build if `.env*`, `.map`, `.docx`, `.ps1` or `legacy/` appear in `out/`. Hidden files return 403 |
| 11 | Secrets | n/a | None required. `.env.example` contains only public values; `.env*.local` is git-ignored. Only `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GTM_ID` exist, both public by nature |
| 12 | Directory listing | Unknown | `Options -Indexes` |
| 13 | Internal routes | — | `/404/` and `/_not-found/` return a real 404 status |

## Content-Security-Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://googleads.g.doubleclick.net https://www.googleadservices.com;
style-src 'self' 'unsafe-inline'; img-src 'self' data: <Google analytics/ads hosts>; font-src 'self';
connect-src 'self' <Google analytics/ads hosts>; frame-src https://www.googletagmanager.com https://td.doubleclick.net;
frame-ancestors 'self'; form-action 'self'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests
```

Tested locally: every page loads with no CSP violations or console errors (E2E). **Retest after any GTM change** — new tags that load other vendors need their hosts added in `scripts/site-config.mjs`.

## Remaining risks (not fixed)

| Risk | Why it remains | Recommendation |
|---|---|---|
| `script-src 'unsafe-inline'` | A static export cannot add per-request nonces to Next.js's inline bootstrap scripts, and GTM custom-HTML tags are inline | Low impact here (no user content is rendered), but if strict CSP is required, deploy as a Node.js app with nonce-based CSP, or compute per-page hashes post-build and avoid GTM custom HTML |
| GTM is a powerful third party | Anyone with GTM publish rights can run script on the site | Restrict GTM publish access; enable 2-step verification on the Google account |
| `.htaccess` not executed locally | No Apache/LiteSpeed here; behaviour was verified with an equivalent Node server driven by the same config | After upload, run the checklist in `DEPLOYMENT.md` (`curl -I` on redirects and headers) |
| HSTS | Set to 1 year without `includeSubDomains`/`preload` | Add those only once every subdomain is HTTPS |
| WhatsApp hand-off | Enquiries go through WhatsApp (Meta). No legal-privilege guarantees | The form tells visitors not to share confidential details. Consider a proper encrypted intake later |
| ESLint 9 | Marked end-of-life upstream; ESLint 10 is not yet supported by `eslint-plugin-react` used by `eslint-config-next` | Dev-only tool, not shipped. Upgrade when the plugin supports ESLint 10 |
| Node.js 20 on the build machine | Node 20 is end-of-life (April 2026) and current tooling requires Node ≥ 22.12 | Install Node 24 LTS (see `README.md`) |
| Legal/compliance content | Unverified claims and outdated law citations | See `content/LEGAL_REVIEW.md` |

## Commands

```bash
npm audit                 # 0 vulnerabilities (2026-11-20)
npm run lint              # includes react/no-danger
npm run test              # unit: link safety, JSON-LD escaping, form sanitising
npm run test:e2e          # headers, 403/404 behaviour, rel=noopener crawl, dataLayer privacy
```
