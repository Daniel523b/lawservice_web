'use client';

import Script from 'next/script';
import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

const CONSENT_KEY = 'jh-consent-v1';

/**
 * Google Tag Manager with Consent Mode v2.
 * - Consent defaults to "denied" before GTM loads; a stored "granted" choice is
 *   re-applied on every page.
 * - GTM loads with `lazyOnload` (browser idle) to protect LCP/INP.
 * - One delegated click listener tracks phone/WhatsApp/email/CTA/language clicks,
 *   replacing the legacy per-link handlers.
 */
export function Analytics({ gtmId, language }: { gtmId: string; language: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('a, button');
      if (!el) return;
      const location = el.closest<HTMLElement>('[data-track-location]')?.dataset.trackLocation ?? el.dataset.trackLocation;
      const explicit = el.dataset.track;
      if (explicit === 'language_switch') {
        trackEvent('language_switch', { location, language: el.dataset.trackLanguage });
        return;
      }
      if (explicit) {
        trackEvent(explicit as Parameters<typeof trackEvent>[0], { location, language });
        return;
      }
      const href = el.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) trackEvent('phone_click', { location, language });
      else if (href.startsWith('https://wa.me/')) trackEvent('whatsapp_click', { location, language });
      else if (href.startsWith('mailto:')) trackEvent('email_click', { location, language });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [language]);

  if (!gtmId) return null;
  return (
    <>
      <Script id="consent-default" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
try{if(localStorage.getItem('${CONSENT_KEY}')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}`}
      </Script>
      <Script id="gtm" strategy="lazyOnload" src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`} />
      <Script id="gtm-start" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});`}
      </Script>
    </>
  );
}

export { CONSENT_KEY };
