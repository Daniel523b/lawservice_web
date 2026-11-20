# Content requiring legal / editorial review

The English site is a new translation of the Arabic legacy content; the Arabic text is preserved as written except for the corrections listed in §3. A UAE-qualified lawyer at the firm should review the items below **before launch**. Nothing here was invented: every item is either legacy content that may be inaccurate or non-compliant, or a translation choice that needs confirmation.

## 1. Claims that need verification (UAE advocate advertising rules)

| Where | Statement | Issue |
|---|---|---|
| Home (legacy) | Counters: +250 awards, +25 qualified lawyers, +10,000 clients, 99% successful cases | **Not rendered.** No evidence; 6 people listed on the team page |
| Home (legacy) | Six 5-star testimonials (Arabic, English, German, French) | **Not rendered.** No source; appear to be placeholders |
| Home, about, civil cases | "More than 20 years" of experience | **Resolved 2026-11-20:** client confirmed "more than 10 years"; all "20 years" statements changed (both languages) |
| Home, about, team | "One of the best law firms / best lawyers in Dubai/UAE" | Superlatives may not be permitted in advocates' advertising |
| Arbitration service | "Partnerships with leading arbitration centres such as DIAC, ADCCAC and TAHKEEM" | **Removed 2026-11-20 (client decision)**: the partnership line and the "strong relationships with arbitration centres" line were deleted (both languages) |
| About | "Clients can follow their cases electronically" | Confirm such a client portal exists |
| Contact / footer | Dubai office "in cooperation with Sterling Legal Consultancy" | Confirm the arrangement and the address may be advertised |
| Private notary, attestation | "Licensed private notary", "licensed and approved firm in Dubai" | **Removed 2026-11-20 (client decision)**: the firm has no private-notary licence. The private-notary page and service 44 were deleted; `/private-notary.html` and `/services/service-44.html` now redirect to `/services/notarization-legal-notices/` |
| Legal drafting | "Working with our partners in the UAE and the United Kingdom" | Confirm |
| Internal training | Named testimonial from an intern (Dany Hanna, University of Birmingham) | **Removed 2026-11-20 (client decision)**: the "Our trainees" section was deleted (both languages) |
| Attestation fee list | 32 fees (AED 350 / 1,050) | **Removed 2026-11-20 (client decision)**: all prices were removed; the page is now a document list that sends a WhatsApp request without prices |
| Privacy policy (new page, 2026-11-20) | Drafted from what the site actually does (no form storage, WhatsApp hand-off, consent-gated Google analytics). Retention period is stated generally | **Needs review** against the UAE PDPL (Federal Decree-Law 45/2021) and the firm's actual retention practice before launch |
| About / contact | "Available around the clock" (24/7) | **Resolved 2026-11-20**: the client confirmed Mon–Sat 09:00–18:00, Sunday closed. The 24/7 wording was replaced on about/contact, terms clause 8 updated, hours shown on the contact section, footer and in JSON-LD |

## 2. Possibly outdated legal references

| Where | Reference | Note |
|---|---|---|
| Banking cases | Federal Law No. (10) of 1980 | **Removed 2026-11-20 (client decision)**: the law citation line was deleted (both languages) |
| Company formation & licensing | Commercial Companies Law No. (2) of 2015 | **Removed 2026-11-20 (client decision)**: the law citation line was deleted (both languages) |
| Insolvency & bankruptcy | Federal Law No. (9) of 2016 on Bankruptcy | **Removed 2026-11-20 (client decision)**: the law citation line was deleted (both languages) |
| All pages citing amended laws | "as amended, most recently by …" | Re-check that the latest amendment cited is still current |

## 3. Corrections made to the Arabic source

- Removed internal editor notes that were publicly visible: service 1 (4 notes), about (2), services 32 and 45 ("بعد ذالك"), private notary ("عاوز نفس التصميم الاسئلة الشائعة انسخ وضيف فى الموقع هذا النص") and terms ("ضيف هذه الصورة عند البند التاسع").
- Private notary: the Q&A that the note referred to is now a real FAQ block; button labels that had leaked into the text ("اتصل بنا الآن", "استفسر عن الأسعار", "احجز موعدك الآن") were removed (the page has real call/WhatsApp buttons). The slogan's machine translations into English, French, Russian, Hindi, Urdu and Chinese were removed; the Arabic slogan is kept (and an English version appears on English pages).
- Bank-loan news piece: inherited the title "المركز الإعلامي" from the media-center page; it now uses its own heading as the title. A stray heading "منصات التواصل الاجتماعي" (part of the old page layout) was removed.
- Global partners, internal training, legal drafting, media center: each ended with a copy of the contact page text ("طلب استشارة قانونية…"). That block is kept once, on the contact page.
- The "Label: text", law-citation and numbered-section lines that the legacy HTML rendered as plain paragraphs are now proper lists and headings (wording unchanged). Tools: `scripts/extract-legacy.mjs`, `scripts/fix-template-pages.mjs`, `scripts/normalize-content.mjs` — all run once; Arabic files were then hand-edited, so do **not** re-run the extractor with `--force`.
- Removed the placeholder heading "تفاصيل الخدمة" from all pages.
- Litigation service: the legacy sentence ended mid-way ("…المعقدة من"); it now ends after "المعقدة".
- Spelling in service titles: المنازاعات→المنازعات, الاتصلات→الاتصالات, تشوية→تشويه, الأستشارات/الإستشارات→الاستشارات, الادمان→الإدمان, الاموال→الأموال, الابعاد→الإبعاد, والافراد→والأفراد.
- Home FAQ: text that had been pasted from a PDF in Arabic presentation-form glyphs was normalised to standard Arabic letters; obvious typos fixed ("ههناك" → "هناك"). The FAQ wording was otherwise lightly edited for readability — please review.

## 4. Translation choices to confirm

| Arabic | English used | Note |
|---|---|---|
| التمييز / النقض | Cassation (tamyeez) / Cassation (naqd) | Dubai uses "Court of Cassation" (تمييز); federal/Abu Dhabi use نقض |
| النيابة العامة | Public Prosecution | |
| الخلع | khula | |
| الولاية التعليمية | educational guardianship | |
| القتل الخطأ | involuntary manslaughter | UAE term is "unintentional killing"; confirm preferred phrasing |
| كاتب العدل الخاص | private notary | |
| قانون الجرائم والعقوبات | Crimes and Penalties Law | Official English title of Federal Decree-Law No. 31 of 2021 |
| Firm name | Jasem Alhammadi Advocates & Legal Consultants | **Resolved 2026-11-20:** spelling confirmed by the client as "Jasem Alhammadi" (matches the logo) |
