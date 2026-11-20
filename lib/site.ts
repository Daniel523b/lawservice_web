/**
 * Single source of truth for business contact details.
 *
 * Values were taken from the legacy site HTML. Items marked `needsConfirmation`
 * conflicted or were incomplete in the legacy files — see AUDIT_REPORT.md §3.3.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://lawservice.ae').replace(/\/+$/, '');

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? 'GTM-WFM6WJHS';

export const business = {
  name: {
    ar: 'جاسم الحمادي للمحاماة والاستشارات القانونية',
    en: 'Jasem Alhammadi Advocates & Legal Consultants',
  },
  shortName: { ar: 'جاسم الحمادي للمحاماة', en: 'Jasem Alhammadi Advocates' },
  slogan: { ar: 'اعلم لكي تسلم… لأن في القانون حياة', en: 'Know the law and stay safe — because in law there is life.' },
  /** E.164 without spaces. Used for tel: links and as the WhatsApp number. */
  phone: '+971564668807',
  phoneDisplay: '+971 56 466 8807',
  whatsapp: '971564668807',
  /** Confirmed by the client on 2026-11-20. */
  email: 'Daniel@lawservice.ae',
  /** Official working hours, confirmed by the client on 2026-11-20: Monday–Saturday 09:00–18:00, Sunday closed. */
  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '18:00',
    label: { ar: 'من الاثنين إلى السبت، 9:00 صباحًا – 6:00 مساءً', en: 'Monday to Saturday, 9:00 a.m. – 6:00 p.m.' },
    closed: { ar: 'الأحد: عطلة', en: 'Sunday: closed' },
  },
  offices: [
    {
      id: 'dubai',
      label: { ar: 'مكتبنا في دبي', en: 'Dubai office' },
      lines: {
        ar: ['بالتعاون مع Sterling Legal Consultancy', 'Office 1105, Iris Bay Tower, Business Bay, Dubai, UAE'],
        en: ['In cooperation with Sterling Legal Consultancy', 'Office 1105, Iris Bay Tower, Business Bay, Dubai, UAE'],
      },
      schema: {
        streetAddress: 'Office 1105, Iris Bay Tower, Business Bay',
        addressLocality: 'Dubai',
        addressCountry: 'AE',
      },
    },
    {
      id: 'abu-dhabi',
      label: { ar: 'مكتب أبوظبي', en: 'Abu Dhabi office' },
      /** Client decision (2026-11-20): show the office name only, without a street address. */
      lines: { ar: [] as string[], en: [] as string[] },
      schema: null,
    },
  ],
  mapUrl: 'https://maps.app.goo.gl/W8QzhKBFfnK7Qy53A',
  social: [
    { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/jasem-alhammadi-advocates-legal-consultations-i-%D8%AC%D8%A7%D8%B3%D9%85-%D8%A7%D9%84%D8%AD%D9%85%D8%A7%D8%AF%D9%89-%D9%84%D9%84%D9%85%D8%AD%D8%A7%D9%85%D8%A7%D8%A9-%D9%88%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%B4%D8%A7%D8%B1%D8%A7%D8%AA-%D8%A7%D9%84%D9%82%D8%A7%D9%86%D9%88%D9%86%D9%8A%D8%A9/' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/lawservice.ae/' },
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61572043673098' },
    { id: 'x', label: 'X', url: 'https://x.com/lawservice_ae' },
    { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/channel/UCqld3PyLECEA3IlIIie4ccQ' },
    { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@lawservice.ae' },
    { id: 'snapchat', label: 'Snapchat', url: 'https://www.snapchat.com/add/lawservice26' },
  ],
} as const;

export type SocialId = (typeof business.social)[number]['id'];
