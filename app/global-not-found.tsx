/* eslint-disable @next/next/no-html-link-for-pages -- global-not-found renders outside both root layouts; links must be full document loads into the Arabic or English layout. */
import type { Metadata } from 'next';
import './globals.css';
import { cormorant, tajawal } from '@/lib/fonts';
import { getDictionary } from '@/lib/i18n';
import { business } from '@/lib/site';

/**
 * Bilingual 404 for any unmatched URL. Static export writes it to out/404.html,
 * which .htaccess serves with a real 404 status (ErrorDocument).
 */
export const metadata: Metadata = {
  title: 'الصفحة غير موجودة | Page not found',
  description: 'الصفحة المطلوبة غير موجودة. The requested page does not exist.',
  robots: { index: false, follow: true },
};

export default function GlobalNotFound() {
  const ar = getDictionary('ar').notFound;
  const en = getDictionary('en').notFound;
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} ${cormorant.variable}`}>
      <body className="bg-navy-950 flex min-h-screen items-center justify-center p-6 text-white">
        <main className="w-full max-w-2xl text-center">
          <p className="text-gold-400 font-display text-7xl font-bold">404</p>
          <section className="mt-6">
            <h1 className="text-3xl font-bold">{ar.title}</h1>
            <p className="mt-3 text-white/80">{ar.text}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="/" className="btn btn-gold">{ar.home}</a>
              <a href="/services/" className="btn btn-outline-light">{ar.services}</a>
            </div>
          </section>
          <hr className="my-10 border-white/10" />
          <section lang="en" dir="ltr">
            <h2 className="text-3xl font-bold">{en.title}</h2>
            <p className="mt-3 text-white/80">{en.text}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="/en/" className="btn btn-gold">{en.home}</a>
              <a href="/en/services/" className="btn btn-outline-light">{en.services}</a>
            </div>
          </section>
          <p className="mt-10 text-sm text-white/50">
            {business.name.ar} · <span lang="en">{business.name.en}</span>
          </p>
        </main>
      </body>
    </html>
  );
}
