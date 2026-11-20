'use client';

import { OPEN_CONSENT_EVENT } from '@/components/analytics/ConsentBanner';

/** Reopens the consent banner so visitors can change or withdraw their choice at any time. */
export function PrivacySettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="hover:text-gold-300 underline underline-offset-4"
    >
      {label}
    </button>
  );
}
