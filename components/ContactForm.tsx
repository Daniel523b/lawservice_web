'use client';

import { useId, useRef, useState } from 'react';
import { WhatsAppIcon } from './icons';
import { trackEvent } from '@/lib/analytics';
import { buildWhatsappMessage, type ContactErrors, type ContactInput, LIMITS, validateContact, whatsappUrl } from '@/lib/contact-form';
import type { Dictionary } from '@/lib/i18n';

interface Props {
  t: Dictionary['form'];
  locale: string;
  /** Used in the drafted message so the firm knows which page the enquiry came from. */
  pageTitle: string;
  location: string;
}

const EMPTY: ContactInput = { name: '', phone: '', email: '', message: '', consent: false };

/**
 * There is no form backend: the validated enquiry is handed to WhatsApp as a
 * drafted message. The UI says so explicitly and never claims the enquiry was
 * "sent" or "saved". Enquiry contents are never sent to analytics.
 */
export function ContactForm({ t, locale, pageTitle, location }: Props) {
  const id = useId();
  const [values, setValues] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [handoffUrl, setHandoffUrl] = useState<string | null>(null);
  const started = useRef(false);
  const summaryRef = useRef<HTMLParagraphElement>(null);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackEvent('contact_form_start', { location, language: locale });
  };

  const update = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateContact(values, t.errors);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as (keyof ContactInput)[])[0];
    if (firstInvalid) {
      trackEvent('contact_form_validation_error', { location, language: locale, field_count: Object.keys(found).length });
      setHandoffUrl(null);
      requestAnimationFrame(() => document.getElementById(`${id}-${firstInvalid}`)?.focus());
      return;
    }
    const url = whatsappUrl(buildWhatsappMessage(values, t, pageTitle));
    // Not a conversion: the visitor still has to press "Send" in WhatsApp.
    trackEvent('contact_form_whatsapp_handoff', { location, language: locale });
    setHandoffUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const field = (key: 'name' | 'phone' | 'email', label: string, type: string, autoComplete: string, required: boolean) => (
    <div>
      <label htmlFor={`${id}-${key}`} className="text-navy-900 mb-1.5 block font-bold">
        {label}
        {required ? <span className="text-red-700"> *</span> : null}
      </label>
      <input
        id={`${id}-${key}`}
        name={key}
        type={type}
        dir={key === 'name' ? 'auto' : 'ltr'}
        autoComplete={autoComplete}
        inputMode={key === 'phone' ? 'tel' : undefined}
        maxLength={key === 'name' ? LIMITS.nameMax + 10 : key === 'email' ? LIMITS.emailMax : 25}
        required={required}
        value={values[key]}
        onFocus={onStart}
        onChange={(e) => update(key, e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
        className={`focus:border-gold-500 focus:ring-gold-500/30 w-full rounded-xl border bg-white px-4 py-3 text-base outline-none focus:ring-4 ${errors[key] ? 'border-red-700' : 'border-navy-900/20'} ${key !== 'name' ? 'text-start rtl:text-right' : ''}`}
      />
      {errors[key] ? (
        <p id={`${id}-${key}-error`} className="mt-1.5 text-sm font-medium text-red-700">
          {errors[key]}
        </p>
      ) : null}
    </div>
  );

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby={`${id}-intro`} className="space-y-4">
      <p id={`${id}-intro`} className="bg-sand text-navy-900 rounded-xl p-3 text-sm leading-6">
        {t.intro}
      </p>
      {hasErrors ? (
        <p ref={summaryRef} role="alert" className="rounded-xl border border-red-700/30 bg-red-50 p-3 text-sm font-bold text-red-800">
          {t.errors.summary}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', t.name, 'text', 'name', true)}
        {field('phone', t.phone, 'tel', 'tel', true)}
      </div>
      {field('email', t.email, 'email', 'email', false)}
      <div>
        <label htmlFor={`${id}-message`} className="text-navy-900 mb-1.5 block font-bold">
          {t.message}
          <span className="text-red-700"> *</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={4}
          dir="auto"
          maxLength={LIMITS.messageMax + 50}
          required
          value={values.message}
          onFocus={onStart}
          onChange={(e) => update('message', e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={`${id}-message-hint${errors.message ? ` ${id}-message-error` : ''}`}
          className={`focus:border-gold-500 focus:ring-gold-500/30 w-full rounded-xl border bg-white px-4 py-3 text-base outline-none focus:ring-4 ${errors.message ? 'border-red-700' : 'border-navy-900/20'}`}
        />
        <p id={`${id}-message-hint`} className="text-muted mt-1.5 text-sm">
          {t.messageHint}
        </p>
        {errors.message ? (
          <p id={`${id}-message-error`} className="mt-1 text-sm font-medium text-red-700">
            {errors.message}
          </p>
        ) : null}
      </div>
      <div>
        <label className="flex items-start gap-3 text-[0.95rem] leading-6">
          <input
            id={`${id}-consent`}
            type="checkbox"
            checked={values.consent}
            onChange={(e) => update('consent', e.target.checked)}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
            className="accent-navy-900 mt-1 h-5 w-5 shrink-0"
          />
          <span>{t.consent}</span>
        </label>
        {errors.consent ? (
          <p id={`${id}-consent-error`} className="mt-1 text-sm font-medium text-red-700">
            {errors.consent}
          </p>
        ) : null}
      </div>
      <button type="submit" className="btn btn-whatsapp w-full">
        <WhatsAppIcon /> {t.submit}
      </button>
      <div aria-live="polite">
        {handoffUrl ? (
          <p className="bg-sand text-navy-900 rounded-xl p-3 text-sm leading-6">
            {t.opened}{' '}
            <a href={handoffUrl} target="_blank" rel="noopener noreferrer" className="font-bold underline">
              {t.openAgain}
            </a>
          </p>
        ) : null}
      </div>
    </form>
  );
}
