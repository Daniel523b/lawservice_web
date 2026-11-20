import { ContactForm } from './ContactForm';
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from './icons';
import { whatsappUrl } from '@/lib/contact-form';
import { getDictionary, type Locale } from '@/lib/i18n';
import { business } from '@/lib/site';

interface Props {
  locale: Locale;
  pageTitle: string;
  location: string;
  /** Heading level: h2 inside pages, h1 is reserved for the page title. */
  id?: string;
}

export function ContactSection({ locale, pageTitle, location, id = 'contact' }: Props) {
  const t = getDictionary(locale);
  return (
    <section id={id} className="bg-sand scroll-mt-24" data-track-location={location}>
      <div className="reveal-stagger mx-auto grid max-w-7xl gap-8 px-4 py-14 lg:grid-cols-5 lg:gap-12 lg:px-6">
        <div className="lg:col-span-2">
          <h2 className="section-title">{t.contact.title}</h2>
          <p className="text-muted mt-3 leading-8">{t.cta.needAdviceText}</p>
          <ul className="mt-6 space-y-4">
            <li>
              <a href={`tel:${business.phone}`} className="group flex items-center gap-3">
                <span className="bg-navy-900 text-gold-300 grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg">
                  <PhoneIcon />
                </span>
                <span>
                  <span className="text-muted block text-sm">{t.contact.phone}</span>
                  <span dir="ltr" className="text-navy-900 group-hover:text-gold-700 font-bold">
                    {business.phoneDisplay}
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3">
                <span className="bg-whatsapp grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-white">
                  <WhatsAppIcon />
                </span>
                <span>
                  <span className="text-muted block text-sm">{t.cta.whatsapp}</span>
                  <span dir="ltr" className="text-navy-900 group-hover:text-gold-700 font-bold">
                    {business.phoneDisplay}
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${business.email}`} className="group flex items-center gap-3">
                <span className="bg-navy-900 text-gold-300 grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg">
                  <MailIcon />
                </span>
                <span>
                  <span className="text-muted block text-sm">{t.contact.email}</span>
                  <span className="text-navy-900 group-hover:text-gold-700 font-bold">{business.email}</span>
                </span>
              </a>
            </li>
            <li className="flex items-start gap-3">
              <span className="bg-navy-900 text-gold-300 grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg">
                <ClockIcon />
              </span>
              <span>
                <span className="text-muted block text-sm">{t.contact.hours}</span>
                <span className="text-navy-900 block font-bold">{business.hours.label[locale]}</span>
                <span className="text-muted block text-[0.95rem]">{business.hours.closed[locale]}</span>
              </span>
            </li>
            {business.offices.map((o) => (
              <li key={o.id} className="flex items-start gap-3">
                <span className="bg-navy-900 text-gold-300 grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg">
                  <MapPinIcon />
                </span>
                <span>
                  <span className="text-navy-900 block font-bold">{o.label[locale]}</span>
                  {o.lines[locale].map((line) => (
                    <span key={line} className="text-muted block text-[0.95rem] leading-7" dir="auto">
                      {line}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={business.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-navy-800 decoration-gold-500 mt-5 inline-block font-bold underline decoration-2 underline-offset-4"
          >
            {t.contact.openMap}
          </a>
        </div>
        <div id={`${id}-form`} className="scroll-mt-24 rounded-3xl bg-white p-5 shadow-[var(--shadow-card)] md:p-8 lg:col-span-3">
          <h2 className="font-display text-navy-900 mb-4 text-2xl font-bold">{t.form.title}</h2>
          <ContactForm t={t.form} locale={locale} pageTitle={pageTitle} location={location} />
        </div>
      </div>
    </section>
  );
}
