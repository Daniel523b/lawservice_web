import type { Metadata, Viewport } from 'next';
import type { Locale } from './i18n';
import { business, SITE_URL } from './site';

export function rootMetadata(locale: Locale): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: business.name[locale],
    formatDetection: { telephone: false, email: false, address: false },
    icons: {
      icon: [
        { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    manifest: '/site.webmanifest',
    // Fill in after verifying the property in Google Search Console (see ANALYTICS.md):
    // verification: { google: '<token>' },
  };
}

export const rootViewport: Viewport = {
  themeColor: '#0B1F3A',
  width: 'device-width',
  initialScale: 1,
};
