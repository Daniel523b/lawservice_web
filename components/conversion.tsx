/**
 * Conversion-focused building blocks. All server components (no JavaScript),
 * except ChatNudge in its own file. Content is taken from the site itself:
 * service names, the firm's offices and languages, and the engagement steps
 * described in the Terms (clauses 9–10). No ratings, results or claims are added.
 */
import { ArrowIcon, DocumentIcon, GlobeIcon, MapPinIcon, PhoneIcon, ScaleIcon, ShieldIcon, WhatsAppIcon } from './icons';
import { whatsappTopicUrl } from '@/lib/contact-form';
import { getService } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';
import { business } from '@/lib/site';

const QUICK_TOPICS = ['corporate-business-law', 'family-personal-status', 'criminal-cases', 'real-estate-law', 'labour-employment-law', 'debt-collection'];

/** Hero card: one tap opens WhatsApp with the chosen topic already written. */
export function QuickConsult({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <div
      data-track-location="hero_quick"
      className="anim-in border-gold-500/30 rounded-3xl border bg-white/[0.07] p-6 shadow-2xl backdrop-blur-md"
      style={{ '--d': '420ms' } as React.CSSProperties}
    >
      <p className="text-gold-300 font-display text-xl font-bold">{t.convert.quickTitle}</p>
      <p className="mt-1 text-sm leading-6 text-white/75">{t.convert.quickText}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {QUICK_TOPICS.map((slug) => {
          const title = getService(slug)!.title[locale];
          return (
            <li key={slug}>
              <a
                href={whatsappTopicUrl(t.convert, title)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:border-gold-400 hover:bg-gold-500 hover:text-navy-950 inline-flex min-h-10 items-center rounded-full border border-white/25 px-3.5 py-1.5 text-sm font-bold text-white transition-colors"
              >
                {title}
              </a>
            </li>
          );
        })}
        <li>
          <a
            href={whatsappTopicUrl(t.convert)}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-whatsapp inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold text-white hover:bg-[#0b6633]"
          >
            <WhatsAppIcon /> {t.convert.quickOther}
          </a>
        </li>
      </ul>
      <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4 text-sm text-white/70">
        <span>{t.convert.quickOr}</span>
        <a href={`tel:${business.phone}`} className="text-gold-300 hover:text-gold-400 inline-flex items-center gap-1.5 font-bold">
          <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
        </a>
      </div>
    </div>
  );
}

const TRUST_ICONS = [ShieldIcon, MapPinIcon, GlobeIcon, ScaleIcon];

export function TrustStrip({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <section aria-label={t.convert.trust.map((i) => i.title).join(' · ')} className="bg-ivory border-navy-900/10 border-b">
      <ul className="reveal-stagger mx-auto grid max-w-7xl gap-px px-4 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        {t.convert.trust.map((item, i) => {
          const Icon = TRUST_ICONS[i]!;
          return (
            <li key={item.title} className="flex items-center gap-4 py-6">
              <span className="bg-navy-900 text-gold-300 grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl shadow-[var(--shadow-card)]">
                <Icon />
              </span>
              <span>
                <span className="text-navy-900 block font-bold">{item.title}</span>
                <span className="text-muted block text-sm leading-6">{item.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function HowItWorks({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  return (
    <section className="bg-navy-950 relative overflow-hidden text-white" aria-labelledby="how-it-works">
      <div aria-hidden="true" className="glow-orb bg-gold-500/20 pointer-events-none absolute top-0 h-80 w-80 rounded-full blur-3xl ltr:-right-20 rtl:-left-20" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-6">
        <div className="reveal max-w-2xl">
          <h2 id="how-it-works" className="font-display text-gold-300 text-3xl font-bold md:text-4xl">
            {t.convert.stepsTitle}
          </h2>
          <p className="mt-3 text-lg text-white/75">{t.convert.stepsLead}</p>
        </div>
        <ol className="reveal-stagger mt-8 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-6">
          {t.convert.steps.map((step, i) => (
            <li key={step.title} className="hover:border-gold-500/60 relative flex gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition-colors md:block md:p-6">
              <span className="from-gold-500 to-gold-300 text-navy-950 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-lg font-extrabold md:h-12 md:w-12 md:rounded-2xl md:text-xl">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-bold md:mt-5 md:text-xl">{step.title}</h3>
                <p className="mt-1 leading-7 text-white/75 md:mt-2">{step.text}</p>
              </div>
              {i < 2 ? (
                <ArrowIcon aria-hidden="true" className="text-gold-500/60 absolute top-9 hidden text-2xl md:block ltr:-right-5 rtl:-left-5" />
              ) : null}
            </li>
          ))}
        </ol>
        <div className="reveal mt-8 flex flex-wrap gap-3 md:mt-10" data-track-location="how_it_works">
          <a href={whatsappTopicUrl(t.convert)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            <WhatsAppIcon /> {t.cta.whatsappLong}
          </a>
          <a href={`tel:${business.phone}`} className="btn btn-outline-light">
            <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/** End-of-article call to action with a WhatsApp message naming the service. */
export function TopicCta({ locale, topic }: { locale: Locale; topic: string }) {
  const t = getDictionary(locale);
  return (
    <aside
      data-track-location="article_cta"
      className="reveal from-navy-900 to-navy-800 relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-[var(--shadow-lift)] md:p-8"
    >
      <DocumentIcon aria-hidden="true" className="text-gold-500/15 absolute -bottom-6 text-[9rem] ltr:-right-4 rtl:-left-4" />
      <p className="font-display text-gold-300 text-2xl font-bold">{t.convert.serviceCtaTitle}</p>
      <p className="mt-2 max-w-xl text-white/80">{t.convert.serviceCtaText}</p>
      <div className="relative mt-5 flex flex-wrap gap-3">
        <a href={whatsappTopicUrl(t.convert, topic)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
          <WhatsAppIcon /> {t.cta.whatsappLong}
        </a>
        <a href={`tel:${business.phone}`} className="btn btn-gold shine">
          <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
        </a>
      </div>
    </aside>
  );
}
