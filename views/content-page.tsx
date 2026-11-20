import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import attestation from '@/content/attestation.json';
import { AttestationCalculator } from '@/components/AttestationCalculator';
import { ContactSection } from '@/components/ContactSection';
import { CtaBand } from '@/components/CtaBand';
import { TopicCta } from '@/components/conversion';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/PageHero';
import { Prose } from '@/components/Prose';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import { ServiceCard } from '@/components/ServiceCard';
import { contentPages, getContentPage, getService, loadDoc } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { serviceSchema, webPageSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';

type Params = { params: Promise<{ page: string }> };

/** Generic content pages (legal drafting, trademarks, notary, terms, …). */
export function contentPageRoute(locale: Locale) {
  return {
    generateStaticParams: () => contentPages.map((p) => ({ page: p.slug })),

    async generateMetadata({ params }: Params): Promise<Metadata> {
      const { page } = await params;
      const cp = getContentPage(page);
      if (!cp) return {};
      const doc = loadDoc(locale, 'pages', page);
      return buildMetadata({ locale, path: paths.page(page), title: doc.title, description: doc.description, image: cp.image });
    },

    async Page({ params }: Params) {
      const { page } = await params;
      const cp = getContentPage(page);
      if (!cp) notFound();
      const t = getDictionary(locale);
      const doc = loadDoc(locale, 'pages', page);
      const path = paths.page(page);
      const isService = !['terms', 'privacy', 'internal-training', 'global-partners'].includes(page);
      const isLegal = page === 'terms' || page === 'privacy';
      const related = cp.related.map((s) => getService(s)).filter((s) => s !== undefined);

      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: doc.title, path },
            ]}
          />
          <JsonLd
            data={isService ? serviceSchema(locale, path, doc.title, doc.description) : webPageSchema(locale, path, doc.title, doc.description)}
          />
          <div className="mx-auto max-w-4xl px-4 py-12 lg:px-6">
            <ResponsiveImage
              imageKey={cp.image}
              alt={doc.title}
              sizes="(min-width: 896px) 832px, 100vw"
              className="mb-8 aspect-[16/9] w-full rounded-2xl object-cover shadow-[var(--shadow-card)]"
              priority
            />
            <Prose blocks={doc.blocks} faqTitle={t.faq} />
            {cp.widget === 'attestation' ? (
              <AttestationCalculator
                t={t.attestation}
                items={attestation.items.map((i) => ({ id: i.id, name: i.name[locale], type: i.type[locale] }))}
              />
            ) : null}
            {!isLegal ? <TopicCta locale={locale} topic={doc.title} /> : null}
          </div>

          {related.length ? (
            <section className="bg-white">
              <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
                <h2 className="section-title">{t.articles.relatedServices}</h2>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          {!isLegal ? <ContactSection locale={locale} pageTitle={doc.title} location="content_page" /> : null}
        </>
      );
    },
  };
}
