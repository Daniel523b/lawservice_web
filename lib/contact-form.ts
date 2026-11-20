import type { Dictionary } from './i18n';
import { business } from './site';

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  message: string;
  consent: boolean;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { nameMin: 2, nameMax: 80, messageMin: 10, messageMax: 1000, emailMax: 120 } as const;

/** Remove control characters (except newlines in the message) and trim. */
export function sanitizeText(value: string, allowNewlines = false): string {
  const stripped = allowNewlines
    ? value.replace(/[\u0000-\u0009\u000B-\u001F\u007F‪-‮⁦-⁩]/g, '')
    : value.replace(/[\u0000-\u001F\u007F‪-‮⁦-⁩]/g, ' ');
  return stripped.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/** Accepts Arabic-Indic and Persian digits, spaces, dashes, dots and parentheses. */
export function normalizePhone(value: string): string {
  const latin = value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  const plus = latin.trim().startsWith('+') ? '+' : '';
  return plus + latin.replace(/[^\d]/g, '');
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function validateContact(input: ContactInput, t: Dictionary['form']['errors']): ContactErrors {
  const errors: ContactErrors = {};
  const name = sanitizeText(input.name);
  if (name.length < LIMITS.nameMin) errors.name = t.nameRequired;
  else if (name.length > LIMITS.nameMax) errors.name = t.nameTooLong;

  const digits = normalizePhone(input.phone).replace('+', '');
  if (digits.length < 7 || digits.length > 15) errors.phone = t.phoneInvalid;

  const email = input.email.trim();
  if (email && (email.length > LIMITS.emailMax || !EMAIL_RE.test(email))) errors.email = t.emailInvalid;

  const message = sanitizeText(input.message, true);
  if (message.length < LIMITS.messageMin) errors.message = t.messageRequired;
  else if (message.length > LIMITS.messageMax) errors.message = t.messageTooLong;

  if (!input.consent) errors.consent = t.consentRequired;
  return errors;
}

export function whatsappUrl(text?: string): string {
  const base = `https://wa.me/${business.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function buildWhatsappMessage(input: ContactInput, t: Dictionary['form'], pageTitle: string): string {
  const lines = [
    `*${t.waHeader}*`,
    `${t.waName}: ${sanitizeText(input.name)}`,
    `${t.waPhone}: ${normalizePhone(input.phone)}`,
  ];
  const email = input.email.trim();
  if (email) lines.push(`${t.waEmail}: ${email}`);
  lines.push(`${t.waPage}: ${sanitizeText(pageTitle).slice(0, 120)}`, '', `${t.waMessage}:`, sanitizeText(input.message, true));
  return lines.join('\n');
}

/** WhatsApp link with a short greeting naming the topic (service or page) the visitor is asking about. */
export function whatsappTopicUrl(t: { waGreeting: string; waGeneral: string }, topic?: string): string {
  return whatsappUrl(topic ? `${t.waGreeting} ${topic}` : t.waGeneral);
}
