import { describe, expect, it } from 'vitest';
import { buildWhatsappMessage, normalizePhone, sanitizeText, validateContact, whatsappUrl } from '@/lib/contact-form';
import { getDictionary } from '@/lib/i18n';

const en = getDictionary('en').form;
const ar = getDictionary('ar').form;
const valid = { name: 'Jane Doe', phone: '+971 50 123 4567', email: '', message: 'I need advice on a lease.', consent: true };

describe('validateContact', () => {
  it('accepts a valid enquiry (email optional)', () => {
    expect(validateContact(valid, en.errors)).toEqual({});
  });

  it('reports every invalid field with localised messages', () => {
    const errors = validateContact({ name: 'J', phone: '12', email: 'bad', message: 'short', consent: false }, ar.errors);
    expect(errors).toEqual({
      name: ar.errors.nameRequired,
      phone: ar.errors.phoneInvalid,
      email: ar.errors.emailInvalid,
      message: ar.errors.messageRequired,
      consent: ar.errors.consentRequired,
    });
  });

  it('rejects over-long messages', () => {
    expect(validateContact({ ...valid, message: 'x'.repeat(1001) }, en.errors).message).toBe(en.errors.messageTooLong);
  });

  it('accepts Arabic-Indic digits in phone numbers', () => {
    expect(normalizePhone('+٩٧١ ٥٠ ١٢٣ ٤٥٦٧')).toBe('+971501234567');
    expect(validateContact({ ...valid, phone: '٠٥٠١٢٣٤٥٦٧' }, en.errors).phone).toBeUndefined();
  });
});

describe('sanitizeText', () => {
  it('strips control and bidi-override characters', () => {
    expect(sanitizeText('a\u0000b‮c  d')).toBe('a b c d');
  });
  it('keeps single newlines in messages', () => {
    expect(sanitizeText('line1\nline2\n\n\n\nline3', true)).toBe('line1\nline2\n\nline3');
  });
});

describe('WhatsApp hand-off', () => {
  it('targets the firm number and URL-encodes the drafted text', () => {
    const url = whatsappUrl(buildWhatsappMessage(valid, en, 'Contact Us'));
    expect(url.startsWith('https://wa.me/971564668807?text=')).toBe(true);
    const text = decodeURIComponent(url.split('text=')[1]!);
    expect(text).toContain('Jane Doe');
    expect(text).toContain('+971501234567');
    expect(text).toContain('Page: Contact Us');
    expect(text).not.toContain('Email:');
  });
});
