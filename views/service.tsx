import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactSection } from '@/components/ContactSection';
import { CtaBand } from '@/components/CtaBand';
import { TopicCta } from '@/components/conversion';
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/PageHero';
import { Prose } from '@/components/Prose';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import { ReadingProgress } from '@/components/ReadingProgress';
import { ServiceCard } from '@/components/ServiceCard';
import { whatsappTopicUrl } from '@/lib/contact-form';
import { getService, loadDoc, relatedServices, services } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { serviceSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';
import { business } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

/** Service pages that overlap with a dedicated page link to it (reduces cannibalisation). */
const SEE_ALSO: Record<string, { path: string; label: Record<Locale, string> }> = {
  attestation: {
    path: paths.page('attestation-services'),
    label: { ar: 'اطّلع على قائمة رسوم خدمات التصديق', en: 'See the attestation services fee list' },
  },
  'private-notary-services': {
    path: paths.page('private-notary'),
    label: { ar: 'المزيد عن خدمات كاتب العدل الخاص', en: 'More about our private notary services' },
  },
  'contract-drafting': {
    path: paths.page('legal-drafting'),
    label: { ar: 'قائمة خدمات الصياغة القانونية', en: 'Full list of legal drafting services' },
  },
  'intellectual-property': {
    path: paths.page('trademark'),
    label: { ar: 'تسجيل العلامات التجارية', en: 'Trademark registration' },
  },
};

export function serviceRoute(locale: Locale) {
  return {
    generateStaticParams: () => services.map((s) => ({ slug: s.slug })),

    async generateMetadata({ params }: Params): Promise<Metadata> {
      const { slug } = await params;
      const service = getService(slug);
      if (!service) return {};
      const doc = loadDoc(locale, 'services', slug);
      return buildMetadata({
        locale,
        path: paths.service(slug),
        title: doc.title,
        description: doc.description,
        image: `services/${slug}`,
      });
    },

    async Page({ params }: Params) {
      const { slug } = await params;
      const service = getService(slug);
      if (!service) notFound();
      const t = getDictionary(locale);
      const doc = loadDoc(locale, 'services', slug);
      const related = relatedServices(service, 3);
      const seeAlso = SEE_ALSO[slug];
      const path = paths.service(slug);

      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            eyebrow={t.categories[service.category]}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: t.nav.services, path: paths.services },
              { name: doc.title, path },
            ]}
          />
          <ReadingProgress />
          <JsonLd data={serviceSchema(locale, path, doc.title, doc.description)} />

          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6">
            <article className="min-w-0">
              <ResponsiveImage
                imageKey={`services/${slug}`}
                alt={doc.title}
                sizes="(min-width: 1024px) 760px, 100vw"
                className="mb-8 aspect-[16/9] w-full rounded-2xl object-cover shadow-[var(--shadow-card)]"
                priority
              />
              <Prose blocks={doc.blocks} faqTitle={t.faq} />
              <TopicCta locale={locale} topic={doc.title} />
              {seeAlso ? (
                <p className="mt-8">
                  <Link href={localePath(locale, seeAlso.path)} className="btn btn-navy">
                    {seeAlso.label[locale]} <ArrowIcon />
                  </Link>
                </p>
              ) : null}
            </article>

            <aside className="lg:sticky lg:top-28 lg:self-start" data-track-location="service_sidebar">
              <div className="bg-navy-900 rounded-2xl p-6 text-white shadow-[var(--shadow-lift)]">
                <p className="font-display text-gold-300 text-xl font-bold">{t.cta.needAdvice}</p>
                <p className="mt-2 text-sm leading-7 text-white/80">{t.cta.needAdviceText}</p>
                <div className="mt-5 grid gap-3">
                  <a href={whatsappTopicUrl(t.convert, doc.title)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp w-full">
                    <WhatsAppIcon /> {t.cta.whatsappLong}
                  </a>
                  <a href={`tel:${business.phone}`} className="btn btn-gold w-full">
                    <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
                  </a>
                  <Link href="#contact-form" data-track="consultation_cta_click" className="btn btn-outline-light w-full">
                    {t.cta.consult}
                  </Link>
                </div>
              </div>
              <nav aria-label={`${t.service.otherServices} ${t.categories[service.category]}`} className="mt-6 rounded-2xl bg-white p-6 shadow-[var(--shadow-card)]">
                <p className="text-navy-900 mb-3 font-bold">
                  {t.service.otherServices} {t.categories[service.category]}
                </p>
                <ul className="space-y-1">
                  {services
                    .filter((s) => s.category === service.category)
                    .map((s) => (
                      <li key={s.slug}>
                        <Link
                          href={localePath(locale, paths.service(s.slug))}
                          aria-current={s.slug === slug ? 'page' : undefined}
                          className="hover:bg-ivory hover:text-gold-700 aria-[current=page]:bg-navy-900 block rounded-lg px-3 py-2 text-[0.95rem] leading-6 aria-[current=page]:font-bold aria-[current=page]:text-white"
                        >
                          {s.title[locale]}
                        </Link>
                      </li>
                    ))}
                </ul>
              </nav>
            </aside>
          </div>

          {related.length ? (
            <section className="bg-white">
              <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
                <h2 className="section-title">{t.service.related}</h2>
                <div className="reveal-stagger mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((s) => (
                    <ServiceCard
                      key={s.slug}
                      href={localePath(locale, paths.service(s.slug))}
                      title={s.title[locale]}
                      imageKey={`services/${s.slug}`}
                      cta={t.cta.learnMore}
                    />
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          <CtaBand locale={locale} />
          <ContactSection locale={locale} pageTitle={doc.title} location="service_page" />
        </>
      );
    },
  };
}
