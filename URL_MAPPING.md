# URL Mapping (legacy → new)

Source of truth: `content/legacy-redirects.json`. The build turns it into permanent **301** redirects in `out/.htaccess`, and the test suite checks every entry.

Rules applied in addition to the table:
- Each legacy URL is also redirected **without** the `.html` extension (e.g. `/about` → `/about/`), in case the old host served extensionless URLs.
- Every redirect goes straight to the final URL (no chains). New URLs end with `/`; Apache adds the slash to a slash-less directory URL with one 301.
- Every Arabic URL `/x/` has an English equivalent `/en/x/`. The legacy site had no real English pages, so only `/en/index.html` needs a redirect.

| # | Legacy URL | New Arabic URL | New English URL | Title |
|---|---|---|---|---|
| 1 | `/index.html` | `/` | `/en/` |  |
| 2 | `/about.html` | `/about/` | `/en/about/` |  |
| 3 | `/team.html` | `/team/` | `/en/team/` |  |
| 4 | `/services.html` | `/services/` | `/en/services/` |  |
| 5 | `/contact.html` | `/contact/` | `/en/contact/` |  |
| 6 | `/articles.html` | `/articles/` | `/en/articles/` |  |
| 7 | `/article1.html` | `/articles/influencer-legal-risks-uae/` | `/en/articles/influencer-legal-risks-uae/` |  |
| 8 | `/media-center.html` | `/media-center/` | `/en/media-center/` |  |
| 9 | `/news1.html` | `/media-center/service-and-usage-charges-dubai/` | `/en/media-center/service-and-usage-charges-dubai/` |  |
| 10 | `/news2.html` | `/media-center/artificial-intelligence-legal-framework-uae/` | `/en/media-center/artificial-intelligence-legal-framework-uae/` |  |
| 11 | `/news3.html` | `/media-center/judicial-notifications-uae/` | `/en/media-center/judicial-notifications-uae/` |  |
| 12 | `/notary.html` | `/attestation-services/` | `/en/attestation-services/` |  |
| 13 | `/private-notary.html` | `/services/notarization-legal-notices/` | `/en/services/notarization-legal-notices/` | Page removed 2026-11-20 (no private-notary licence) |
| 14 | `/legal-drafting.html` | `/legal-drafting/` | `/en/legal-drafting/` |  |
| 15 | `/trademark.html` | `/trademark/` | `/en/trademark/` |  |
| 16 | `/trademark-monitoring.html` | `/trademark-monitoring/` | `/en/trademark-monitoring/` |  |
| 17 | `/global-partners.html` | `/global-partners/` | `/en/global-partners/` |  |
| 18 | `/internal-training.html` | `/internal-training/` | `/en/internal-training/` |  |
| 19 | `/terms.html` | `/terms/` | `/en/terms/` |  |
| 20 | `/en/index.html` | `—` | `/en/` |  |
| 21 | `/services/service-1.html` | `/services/corporate-business-law/` | `/en/services/corporate-business-law/` | Corporate and Business Law |
| 22 | `/services/service-2.html` | `/services/litigation-dispute-resolution/` | `/en/services/litigation-dispute-resolution/` | Litigation and Dispute Resolution |
| 23 | `/services/service-3.html` | `/services/contract-drafting/` | `/en/services/contract-drafting/` | Drafting Contracts and Legal Documents |
| 24 | `/services/service-4.html` | `/services/real-estate-law/` | `/en/services/real-estate-law/` | Real Estate Law and Property Disputes |
| 25 | `/services/service-5.html` | `/services/labour-employment-law/` | `/en/services/labour-employment-law/` | Labour and Employment Law |
| 26 | `/services/service-6.html` | `/services/criminal-cases/` | `/en/services/criminal-cases/` | Criminal Cases |
| 27 | `/services/service-7.html` | `/services/debt-collection/` | `/en/services/debt-collection/` | Debt Collection and Financial Claims |
| 28 | `/services/service-8.html` | `/services/insurance-claims/` | `/en/services/insurance-claims/` | Insurance Claims |
| 29 | `/services/service-9.html` | `/services/claims-against-banks/` | `/en/services/claims-against-banks/` | Claims Against Banks |
| 30 | `/services/service-10.html` | `/services/intellectual-property/` | `/en/services/intellectual-property/` | Intellectual Property Protection |
| 31 | `/services/service-11.html` | `/services/notarization-legal-notices/` | `/en/services/notarization-legal-notices/` | Notarization and Legal Notices |
| 32 | `/services/service-12.html` | `/services/legal-consultations/` | `/en/services/legal-consultations/` | Legal Consultations for Companies and Individuals |
| 33 | `/services/service-13.html` | `/services/court-representation/` | `/en/services/court-representation/` | Litigation and Client Representation Before the Courts |
| 34 | `/services/service-14.html` | `/services/commercial-cases/` | `/en/services/commercial-cases/` | Commercial Cases |
| 35 | `/services/service-15.html` | `/services/civil-cases/` | `/en/services/civil-cases/` | Civil Cases |
| 36 | `/services/service-16.html` | `/services/pleading-courts-committees/` | `/en/services/pleading-courts-committees/` | Pleading Before Courts and Committees |
| 37 | `/services/service-17.html` | `/services/enforcement-rights-recovery/` | `/en/services/enforcement-rights-recovery/` | Enforcement and Recovery of Rights |
| 38 | `/services/service-18.html` | `/services/appeals-cassation/` | `/en/services/appeals-cassation/` | Appeals and Cassation |
| 39 | `/services/service-19.html` | `/services/family-personal-status/` | `/en/services/family-personal-status/` | Personal Status and Family Cases |
| 40 | `/services/service-20.html` | `/services/inheritance-estates/` | `/en/services/inheritance-estates/` | Inheritance and Estate Cases |
| 41 | `/services/service-21.html` | `/services/rental-disputes/` | `/en/services/rental-disputes/` | Rental Disputes |
| 42 | `/services/service-22.html` | `/services/arbitration/` | `/en/services/arbitration/` | Arbitration |
| 43 | `/services/service-23.html` | `/services/banking-cases/` | `/en/services/banking-cases/` | Banking Cases |
| 44 | `/services/service-24.html` | `/services/medical-malpractice/` | `/en/services/medical-malpractice/` | Medical Malpractice Cases |
| 45 | `/services/service-25.html` | `/services/insolvency-bankruptcy/` | `/en/services/insolvency-bankruptcy/` | Insolvency and Bankruptcy |
| 46 | `/services/service-26.html` | `/services/administrative-cases/` | `/en/services/administrative-cases/` | Administrative Cases |
| 47 | `/services/service-27.html` | `/services/cybercrime/` | `/en/services/cybercrime/` | Cybercrime |
| 48 | `/services/service-28.html` | `/services/company-formation-licensing/` | `/en/services/company-formation-licensing/` | Company Formation and Licensing |
| 49 | `/services/service-29.html` | `/services/legal-translation/` | `/en/services/legal-translation/` | Certified Legal Translation |
| 50 | `/services/service-30.html` | `/services/business-investor-services/` | `/en/services/business-investor-services/` | Legal Services for Business People and Investors |
| 51 | `/services/service-31.html` | `/services/premium-services-hnwi/` | `/en/services/premium-services-hnwi/` | Premium Legal Services for High-Net-Worth Business People |
| 52 | `/services/service-32.html` | `/services/private-services-hnwi/` | `/en/services/private-services-hnwi/` | Private Legal Services for High-Net-Worth Business People |
| 53 | `/services/service-33.html` | `/services/family-business/` | `/en/services/family-business/` | Legal Consultancy for Family Businesses |
| 54 | `/services/service-34.html` | `/services/international-business/` | `/en/services/international-business/` | Legal Consultancy for International Business |
| 55 | `/services/service-35.html` | `/services/military-cases/` | `/en/services/military-cases/` | Military Cases |
| 56 | `/services/service-36.html` | `/services/drug-cases/` | `/en/services/drug-cases/` | Drug and Addiction Cases |
| 57 | `/services/service-37.html` | `/services/accident-cases/` | `/en/services/accident-cases/` | Accident Cases |
| 58 | `/services/service-38.html` | `/services/mergers-acquisitions/` | `/en/services/mergers-acquisitions/` | Mergers and Acquisitions |
| 59 | `/services/service-39.html` | `/services/sports-disputes/` | `/en/services/sports-disputes/` | Sports Disputes |
| 60 | `/services/service-40.html` | `/services/legal-opinions/` | `/en/services/legal-opinions/` | Specialised Legal Opinions |
| 61 | `/services/service-41.html` | `/services/telecommunications-cases/` | `/en/services/telecommunications-cases/` | Telecommunications Cases |
| 62 | `/services/service-42.html` | `/services/transport-cases/` | `/en/services/transport-cases/` | Land, Sea and Air Transport Cases |
| 63 | `/services/service-43.html` | `/services/attestation/` | `/en/services/attestation/` | Attestation Services |
| 64 | `/services/service-44.html` | `/services/notarization-legal-notices/` | `/en/services/notarization-legal-notices/` | Private Notary Services — removed 2026-11-20, redirected |
| 65 | `/services/service-45.html` | `/services/deportation-cases/` | `/en/services/deportation-cases/` | Deportation Cases |
| 66 | `/services/service-46.html` | `/services/money-laundering/` | `/en/services/money-laundering/` | Money Laundering Cases |
| 67 | `/services/service-47.html` | `/services/defamation/` | `/en/services/defamation/` | Defamation Cases |
| 68 | `/services/service-48.html` | `/services/forgery/` | `/en/services/forgery/` | Forgery Cases |
| 69 | `/services/service-49.html` | `/services/involuntary-manslaughter/` | `/en/services/involuntary-manslaughter/` | Involuntary Manslaughter Cases |
| 70 | `/services/service-50.html` | `/services/weapons-cases/` | `/en/services/weapons-cases/` | Weapons Cases for Companies and Individuals |
| 71 | `/services/service-51.html` | `/services/cryptocurrency/` | `/en/services/cryptocurrency/` | Cryptocurrency Cases |
| 72 | `/services/service-52.html` | `/services/fraud/` | `/en/services/fraud/` | Fraud Cases |
| 73 | `/services/service-53.html` | `/services/breach-of-trust/` | `/en/services/breach-of-trust/` | Breach of Trust Cases |

## New pages without a legacy URL
| Arabic | English | Content origin |
|---|---|---|
| `/articles/criminal-and-civil-claims/` | `/en/articles/criminal-and-civil-claims/` | Article that was embedded in `/articles.html` |
| `/media-center/bank-loan-default-uae/` | `/en/media-center/bank-loan-default-uae/` | News piece that was embedded in `/media-center.html` |

## Removed (never existed)
`/article2.html` … `/article6.html` were linked from placeholder cards but never existed. They are not redirected and correctly return 404.
