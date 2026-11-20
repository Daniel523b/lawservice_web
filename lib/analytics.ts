/**
 * Thin, typed wrapper around the GTM dataLayer.
 *
 * Privacy rule: never push names, phone numbers, emails or enquiry text.
 * Only event names and non-identifying context (location on page, language).
 */
export type AnalyticsEvent =
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'contact_form_start'
  | 'contact_form_validation_error'
  | 'contact_form_whatsapp_handoff'
  /**
   * Reserved for a real server-confirmed submission. The site currently has no
   * form backend, so this event is intentionally never fired (see ANALYTICS.md).
   */
  | 'contact_form_submit_success'
  | 'consultation_cta_click'
  | 'language_switch'
  | 'attestation_quote_click';

export interface EventParams {
  /** Where on the page the interaction happened, e.g. "header", "footer", "floating". */
  location?: string;
  language?: string;
  [key: string]: string | number | boolean | undefined;
}

const FORBIDDEN_KEYS = /name|phone|email|message|text|tel/i;

type DataLayerWindow = Window & { dataLayer?: unknown[] };

export function trackEvent(event: AnalyticsEvent, params: EventParams = {}): void {
  if (typeof window === 'undefined') return;
  const safe: EventParams = {};
  for (const [k, v] of Object.entries(params)) {
    if (k !== 'location' && k !== 'language' && FORBIDDEN_KEYS.test(k)) continue;
    safe[k] = v;
  }
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...safe, page_path: window.location.pathname });
}
