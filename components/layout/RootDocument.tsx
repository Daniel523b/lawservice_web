import type { ReactNode } from 'react';
import { Analytics } from '@/components/analytics/Analytics';
import { ConsentBanner } from '@/components/analytics/ConsentBanner';
import { cormorant, tajawal } from '@/lib/fonts';
import { getDictionary, type Locale, localeMeta } from '@/lib/i18n';
import { localePath } from '@/lib/routes';
import { GTM_ID } from '@/lib/site';
import { FloatingContact } from './FloatingContact';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** The full HTML document shared by the Arabic and English root layouts. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = getDictionary(locale);
  const meta = localeMeta[locale];
  const fontVars = locale === 'en' ? `${tajawal.variable} ${cormorant.variable}` : tajawal.variable;
  return (
    <html lang={meta.htmlLang} dir={meta.dir} className={fontVars}>
      <body className="flex min-h-screen flex-col pb-16 md:pb-0">
        <a
          href="#main"
          className="bg-gold-500 text-navy-950 sr-only z-[100] rounded-md px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {t.skipToContent}
        </a>
        <SiteHeader locale={locale} />
        <main id="main" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter locale={locale} />
        <FloatingContact locale={locale} />
        <ConsentBanner labels={t.consent} policyHref={localePath(locale, '/privacy/')} />
        <Analytics gtmId={GTM_ID} language={locale} />
      </body>
    </html>
  );
}
