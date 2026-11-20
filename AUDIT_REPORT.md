# Audit Report — lawservice.ae (legacy static site)

**Audit date:** 2026-11-20  ·  **Scope:** the local workspace (`legacy/` snapshot of the original files).
The live site (https://lawservice.ae) was **not** modified or crawled; everything below is verified against the local files.

## 1. Inventory

| Item | Count | Notes |
|---|---|---|
| HTML pages (total) | **73** | 19 root pages + 1 English page + 53 service pages |
| Service pages (`services/service-N.html`) | **53** | Verified locally (1–53, no gaps) |
| English pages | 1 (`en/index.html`) | A copy of the Arabic home page (see §3.1) |
| Stylesheets | 2 | `css/style.css` (1,895 lines), `css/team_grid.css` |
| JavaScript | 1 shared + inline | `js/script.js` + inline scripts on `index`, `notary`, `private-notary` |
| Images | 83 files, ~57 MB | 5 images > 2 MB (three PNG portraits/photos are 5.9–6.7 MB) |
| Build/maintenance scripts | 9 | `*.ps1`, `unify.js`, `tools/*.ps1` (not part of the site) |
| Source document | 1 | `كاتب العدل الخاص (1).docx/.txt` (source copy for the private-notary page) |

### 1.1 Route inventory

| Legacy URL | Purpose |
|---|---|
| `/index.html` | Home: hero slider, stats, intro, featured services, about, FAQ, testimonials, article/news sliders, contact form, timed popup |
| `/en/index.html` | "English" home (actually Arabic content) |
| `/about.html` | Firm profile, mission, values, practice areas, drafting services list |
| `/team.html` | 6 team members with photos/roles |
| `/services.html` | Grid of all 53 services |
| `/services/service-1..53.html` | One page per practice area (see `URL_MAPPING.md`) |
| `/articles.html` | Articles index **and** a full article (criminal ↔ civil claims) with FAQ + a slider of 6 placeholder cards |
| `/article1.html` | Article: legal risks for influencers in the UAE |
| `/media-center.html` | News index **and** a full news piece (bank-loan default) |
| `/news1.html`, `/news2.html`, `/news3.html` | News: Dubai Law 6/2019 service charges; AI legal framework; judicial notifications |
| `/notary.html` | Attestation services with a JS-built price list (32 items) and WhatsApp quote button |
| `/private-notary.html` | Private notary page with FAQ and WhatsApp form |
| `/legal-drafting.html` | Legal drafting services (long list + FAQ) |
| `/trademark.html`, `/trademark-monitoring.html` | Trademark registration and monitoring |
| `/global-partners.html`, `/internal-training.html` | Partners network, internal training programme |
| `/terms.html` | Terms and conditions |
| `/contact.html` | Contact info + form |

## 2. Findings — verification of the earlier repository review

| # | Reported issue | Verified? | Evidence |
|---|---|---|---|
| 1 | English pages contain Arabic content | **Confirmed** | `en/index.html` differs from `index.html` only in asset paths and the switch label; all body content is Arabic |
| 2 | English `lang`/`dir` incorrect | **Confirmed** | `en/index.html` has `<html lang="ar" dir="rtl">` |
| 3 | Multiple H1s on home page | **Confirmed** | 3 `<h1>` (one per hero slide) on both home pages |
| 4 | Missing canonical & hreflang | **Confirmed** | No `rel=canonical` or `hreflang` on any page |
| 5 | Pages lacking meta description | **Confirmed — 71 of 73** | Only `index.html` and `en/index.html` have one |
| 6 | Duplicate email definitions in JS | **Confirmed** | `CONTACT_INFO` declares `email` twice (`info@` then `Daniel@`); the second wins, so the runtime text-replacement swaps the first `info@lawservice.ae` text node on each page for `Daniel@lawservice.ae` |
| 7 | Conflicting mobile-menu / WhatsApp handlers | **Confirmed** | Dropdown click handlers are registered **4 times** (lines 59, 314, 337, 363); WhatsApp links are rewritten twice (lines 112–122 and 208–212 — the second strips any `?text=`); on `index.html` the popup form has both an inline `onsubmit` and the global form interceptor → **two WhatsApp windows** open per submit |
| 8 | Forms rely on WhatsApp | **Confirmed** | Every `<form>` is intercepted and converted to a `wa.me` link; nothing is submitted to a server; the button label says "Send message" (إرسال الرسالة), implying a submission that never happens |
| 9 | Images > 6 MB | **Confirmed** | `WPS图片打印…png` 6.6 MB, `02.png` 6.4 MB, `محمود.png` 6.3 MB, `سمهر.png` 5.9 MB; `mobile-hero.jpg` is actually a 2.3 MB PNG |
| 10 | Duplicated content/components | **Confirmed** | Header/footer/contact form copied into all 73 files; service 43 vs `notary.html` and service 44 vs `private-notary.html` cover the same topics; services 31 vs 32 have near-identical titles |
| 11 | GTM inconsistently integrated | **Confirmed** | `GTM-WFM6WJHS` appears only on `index.html` and `en/index.html`; the other 71 pages are untracked |
| 12 | Auto popup after 20 s | **Confirmed** | `index.html` inline `setTimeout(…, 20000)` opens `#leadModal` |

## 3. Additional findings

### 3.1 Content & localisation
- **Leaked editor notes are publicly visible** (high priority): `service-1.html` lines 268–272 contain internal instructions ("ايقونة المزيد عند الضغط عليها…", "الصورة دى للصفحه مثال فقط…"); `about.html` (2 notes), `service-32.html`, `service-45.html` ("بعد ذالك").
- Generic placeholder heading "تفاصيل الخدمة" ("Service details") opens every page.
- The articles slider shows **6 placeholder cards** ("عنوان المقال الأول" … "السادس") linking to non-existent `article2–6.html` with missing images.
- The only English text is in `data-en` attributes (navigation and service names); no translation mechanism is active (`script.js` notes the i18n files were removed).
- Spelling issues in service titles (e.g. "المنازاعات", "الاتصلات", "تشوية", "الأستشارات"). Corrected in the new titles; body text otherwise preserved.

### 3.2 Claims requiring verification (legal/compliance review)
UAE advocates are subject to professional-conduct and advertising rules. The following statements are unverified and in places contradictory:
- Stats counters: "+250 awards", "+25 qualified lawyers", "+10,000 clients", "99% successful cases". The team page lists 6 people.
- Experience claims conflict: "more than 20 years" (home, about headline) vs "more than ten years" (about body, FAQ, service 43).
- Six **testimonials** with generic names in five languages (Arabic, English, German, French) and five-star ratings — no source.
- "One of the best law firms in Dubai/UAE" superlatives.

**Decision:** stats and testimonials are **not rendered** in the new site (preserved in `legacy/`), pending the firm's verification. The experience statements are kept as written in the content files and flagged in `content/LEGAL_REVIEW.md`.

### 3.3 Contact data conflicts
| Field | Values found | Resolution |
|---|---|---|
| Email | `info@lawservice.ae` (149× in HTML) vs `Daniel@lawservice.ae` (JS override) | **Client confirmed `Daniel@lawservice.ae` (2026-11-20)**; used everywhere |
| Phone / WhatsApp | `+971564668807` (also written `+971 564 6688 07`) | Single number, consistent |
| Addresses | Abu Dhabi: "مصفح - مصفح 0,5 مبنى - حكومة أبوظبى" (incomplete); Dubai: "Office 1105, Iris Bay Tower, Business Bay" — "in cooperation with Sterling Legal Consultancy" | Dubai address shown as written. **Abu Dhabi: client decided (2026-11-20) to show "مكتب أبوظبي / Abu Dhabi office" only, without an address** |

### 3.4 Technical
- **2,795 broken internal links/assets across 72 of 73 pages.** Service pages copy the root header with root-relative links (e.g. `news1.html` resolves to `/services/news1.html`), the English page links to `/en/services/...` which doesn't exist, plus `article2–6.html`, 6 missing article images, 6 missing service images.
- 22 service pages reference images that don't exist (fallback `onerror` swaps to the 650 KB logo).
- Font Awesome is loaded **twice** (6.4.0 and 6.5.0, ~2 × 100 KB CSS + webfonts), plus a bogus `<script src="https://fontawesome.com">`.
- Google Fonts loaded render-blocking (Tajawal + Cairo, 7 weights).
- `target="_blank"` links without `rel="noopener"` on all 73 pages.
- Hero slider and article slider use `setInterval` autoplay without pause controls (WCAG 2.2.2).
- Hard-coded `onerror`, inline `onclick`/`onsubmit` handlers; global `TreeWalker` text replacement on every page load.
- No `robots.txt`, `sitemap.xml`, structured data, Open Graph, or favicons.
- `.gitignore` is UTF-16 encoded (`/lawer-site/`) and ineffective.
- Form fields have placeholders but no `<label>`s; icon-only social links have no accessible names.
- Desktop hero background image is only 644×421 px.

## 4. Priorities

| Priority | Items |
|---|---|
| P0 (fix before any launch) | Leaked editor notes; broken links; English site in Arabic; duplicate WhatsApp windows; unverified claims; email conflict |
| P1 | Meta descriptions, canonical/hreflang, sitemap/robots, single H1, structured data, GTM on all pages, image weight |
| P2 | Accessibility (labels, autoplay, names), Font Awesome removal, popup removal, security headers |
| P3 | Content cannibalisation (43↔notary, 44↔private-notary, 31↔32, 2↔13↔16, 9↔23) — content/editorial decision |

See `MIGRATION_PLAN.md` for the approach and `URL_MAPPING.md` for every URL.
