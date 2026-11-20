import Link from 'next/link';
import { PhoneIcon, WhatsAppIcon } from './icons';
import { whatsappUrl } from '@/lib/contact-form';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { business } from '@/lib/site';

export function CtaBand({ locale, location = 'cta_band' }: { locale: Locale; location?: string }) {
  const t = getDictionary(locale);
  return (
    <section className="bg-navy-900 text-white" data-track-location={location}>
      <div className="reveal mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-12 md:flex-row md:items-center md:justify-between lg:px-6">
        <div>
          <h2 className="font-display text-gold-300 text-2xl font-bold md:text-3xl">{t.cta.needAdvice}</h2>
          <p className="mt-2 max-w-2xl text-white/80">{t.cta.needAdviceText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`${localePath(locale, paths.contact)}#contact-form`} data-track="consultation_cta_click" className="btn btn-gold shine">
            {t.cta.consult}
          </Link>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            <WhatsAppIcon /> {t.cta.whatsapp}
          </a>
          <a href={`tel:${business.phone}`} className="btn btn-outline-light">
            <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
