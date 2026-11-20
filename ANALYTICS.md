# Analytics, tracking and consent

## What is installed

- **Google Tag Manager** container `GTM-WFM6WJHS` — the ID found on the legacy home page (verified in `legacy/index.html`). Set via `NEXT_PUBLIC_GTM_ID`; an empty value disables GTM entirely.
- Loaded once per page from `components/analytics/Analytics.tsx`, after the browser is idle (`lazyOnload`), so it does not delay rendering.
- **Consent Mode v2:** before GTM loads, `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage` are set to `denied`. The consent banner stores the visitor's choice in `localStorage` (`jh-consent-v1`) and sends `gtag('consent','update', …)`.
- No GA4 measurement ID, Ads conversion ID or Search Console token is hard-coded — none were available, and they belong in GTM / Search Console.

## Events pushed to `dataLayer`

| Event | When | Parameters |
|---|---|---|
| `whatsapp_click` | Any click on a `https://wa.me/` link | `location` (header, hero, sticky_bar, floating, footer, service_sidebar…), `language` |
| `phone_click` | Any click on a `tel:` link | `location`, `language` |
| `email_click` | Any click on a `mailto:` link | `location`, `language` |
| `consultation_cta_click` | "Request a consultation" buttons | `location`, `language` |
| `language_switch` | Language switcher | `language` (target) |
| `contact_form_start` | First focus in the contact form | `location`, `language` |
| `contact_form_validation_error` | Submit with invalid fields | `field_count` |
| `contact_form_whatsapp_handoff` | Valid form → WhatsApp opened with a draft | `location`, `language` |
| `attestation_quote_click` | Quote button in the attestation fee list | `location` |
| `contact_form_submit_success` | **Reserved — never fired today.** There is no form backend; the visitor still has to press *Send* in WhatsApp | — |

Every event also carries `page_path`.

**Privacy:** names, phone numbers, emails and enquiry text are never pushed (`lib/analytics.ts` drops personal-looking keys; an E2E test asserts the enquiry text never reaches `dataLayer`).

**Note on the existing GTM container (found in testing, 2026-11-20):** container `GTM-WFM6WJHS` has GTM's built-in *Form Interaction* tracking enabled. That auto-event (`gtm.formInteract`) keeps a reference to the form field in `dataLayer`; nothing is sent to Google unless a tag or variable reads the field value. Check that no tag uses *Form Element / Form Text* variables with this form, or disable the form triggers. The site's own `contact_form_*` events already cover form tracking without personal data.

**Conversions:** do **not** mark `whatsapp_click` or `contact_form_whatsapp_handoff` as "new client" conversions — they mean "started a conversation". If used in Google Ads, import them as *secondary* conversions (e.g. "Lead – WhatsApp intent").

## GTM setup (to do in tagmanager.google.com)

1. **Consent:** Admin → Container settings → enable *Consent overview*. Set the GA4 and Ads tags to require `analytics_storage` / `ad_storage`.
2. **GA4:** create a *Google tag* with your GA4 measurement ID (`G-…`), trigger *Initialization – All Pages*.
3. **Events:** for each event above, create a *Custom Event* trigger with the event name, and a *GA4 Event* tag forwarding `location`, `language`, `page_path` as event parameters. Register them as custom dimensions in GA4.
4. **Key events (GA4):** mark `phone_click`, `whatsapp_click` and `contact_form_whatsapp_handoff` as key events if desired — remembering they are intents, not confirmed leads.
5. **Google Ads (optional):** add *Conversion Linker* (all pages) and *Google Ads Conversion Tracking* tags on the chosen intent events.
6. Preview with Tag Assistant on the staging URL, then publish.

If GTM later loads other vendors (e.g. Meta Pixel, Hotjar), add their domains to the CSP in `scripts/site-config.mjs` and rebuild.

## UTM attribution

Use standard UTM parameters on campaign links (`?utm_source=…&utm_medium=…&utm_campaign=…`). GA4 reads them automatically; nothing in the site strips query strings. Redirects preserve the query string.

## Search Console

Verify the domain property via DNS (preferred) — or add the HTML-tag token in `lib/root-metadata.ts` (`verification.google`) and rebuild. Submit `https://lawservice.ae/sitemap.xml`. Both languages are listed with `hreflang` alternates.
