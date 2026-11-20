# Replacement photos

Put real, free-to-use photos here to replace the AI-generated legacy images. Then run `npm run images` and `npm run build`.

Use **Unsplash** (unsplash.com) or **Pexels** (pexels.com): both licences allow free commercial use without permission. Avoid **Unsplash+** images (marked with a crown). They are paid.

## Rules

- **JPG or PNG, at least 1600 px wide** (the hero image: at least 2000 px). The build resizes and converts them to WebP automatically.
- Prefer photos **without identifiable faces** (gavels, documents, Dubai, offices, handshakes from behind). Visitors must not think the people shown are the firm's lawyers.
- **Do not replace the team photos** (`team/...`) with stock photos. Those are real people. Use real photos of the team instead.
- Note the source link of each photo in `CREDITS.md` (attribution is optional on Unsplash and Pexels, but keep a record).

## File names

The file name decides where the photo appears. Any name you don't provide keeps the current image.

### Essential (most visible)

| File | Where | Search terms |
|---|---|---|
| `hero/desktop.jpg` | Home page hero, computer (behind a dark navy overlay) | `dubai skyline night`, `law office dark`, `law library` |
| `hero/mobile.jpg` | Home page hero, phone (portrait image) | `dubai tower vertical`, `law books vertical` |
| `home/about.jpg` | Home page, "about" section | `lawyer desk documents`, `law office` |
| `home/partner.jpg` | Home page, "trusted partner" section | `business handshake`, `signing contract` |
| `home/faq.jpg` | Home page, FAQ section (computer) | `law books`, `legal documents` |

### One photo per service category (covers all 53 services)

| File | Services covered | Search terms |
|---|---|---|
| `services/_business.jpg` | Companies, contracts, M&A, IP, consultations… | `business meeting`, `contract signing` |
| `services/_disputes.jpg` | Litigation, banking, insurance, real estate, arbitration… | `court gavel`, `courtroom` |
| `services/_individuals.jpg` | Family, labour, inheritance, medical, accidents | `family lawyer consultation`, `documents table` |
| `services/_criminal.jpg` | Criminal, cybercrime, fraud, forgery… | `justice scales`, `handcuffs gavel` |
| `services/_documents.jpg` | Notarisation, attestation, translation, private notary | `notary stamp`, `signing document` |

To give a specific service its own photo, use its slug, e.g. `services/arbitration.jpg`, `services/real-estate-law.jpg`. The slug is the last part of its page URL (`/services/<slug>/`). A specific photo always beats the category photo.

### Content pages (optional)

`pages/about.jpg`, `pages/contact.jpg`, `pages/articles.jpg`, `pages/media-center.jpg`, `pages/attestation-services.jpg`, `pages/private-notary.jpg`, `pages/legal-drafting.jpg`, `pages/trademark.jpg`, `pages/trademark-monitoring.jpg`, `pages/internal-training.jpg`, `pages/global-partners.jpg`, `pages/terms.jpg`

## Then

```bash
npm run images -- --force
npm run build
npm start
```
