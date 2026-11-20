'use client';

import { useEffect, useState } from 'react';
import { CONSENT_KEY } from './Analytics';

interface Props {
  labels: { text: string; accept: string; decline: string; label: string; policy: string };
  policyHref: string;
}

/** Dispatched by the footer "Privacy settings" button to reopen the banner. */
export const OPEN_CONSENT_EVENT = 'jh-open-consent';

type Gtag = (...args: unknown[]) => void;

function readChoice(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return 'unavailable'; // storage blocked: don't nag on every page
  }
}

/** Small, non-blocking consent prompt for analytics/ads storage (Consent Mode v2). */
export function ConsentBanner({ labels, policyHref }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Defer until after first paint so it never competes with LCP.
    const id = window.setTimeout(() => setVisible(readChoice() === null), 1200);
    const reopen = () => setVisible(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
    };
  }, []);

  const choose = (value: 'granted' | 'denied') => {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* storage blocked — choice applies to this page only */
    }
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    gtag?.('consent', 'update', {
      ad_storage: value,
      ad_user_data: value,
      ad_personalization: value,
      analytics_storage: value,
    });
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <section
      aria-label={labels.label}
      className="bg-navy-950 fixed inset-x-3 bottom-20 z-50 mx-auto max-w-xl rounded-2xl border border-white/10 p-4 text-sm text-white shadow-2xl md:bottom-6"
    >
      <p className="leading-7">
        {labels.text}{' '}
        <a href={policyHref} className="text-gold-300 hover:text-gold-400 font-bold underline underline-offset-4">
          {labels.policy}
        </a>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose('granted')} className="btn btn-gold min-h-10 flex-1 py-2 text-sm">
          {labels.accept}
        </button>
        <button type="button" onClick={() => choose('denied')} className="btn btn-outline-light min-h-10 flex-1 py-2 text-sm">
          {labels.decline}
        </button>
      </div>
    </section>
  );
}
