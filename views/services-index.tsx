import type { Metadata } from 'next';
import Link from 'next/link';
import { CtaBand } from '@/components/CtaBand';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/PageHero';
import { ServiceCard } from '@/components/ServiceCard';
import { loadDoc, servicesByCategory } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';
import { absoluteUrl, localePath, paths } from '@/lib/routes';
import { webPageSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';

const COPY = {
  ar: {
    title: 'جميع مجالات خدماتنا',
    lead: 'نقدم مجموعة متكاملة من الخدمات القانونية وفق أعلى المعايير المهنية',
    description:
      'مجالات خدمات مكتب جاسم الحمادي للمحاماة في دبي: قانون الشركات، التقاضي والمنازعات، الأحوال الشخصية، القضايا الجزائية، التوثيق والتصديق، وأكثر من 50 خدمة قانونية.',
  },
  en: {
    title: 'All our practice areas',
    lead: 'A comprehensive range of legal services delivered to the highest professional standards',
    description:
      'Practice areas of Jasem Alhammadi Advocates in Dubai: corporate law, litigation and disputes, family law, criminal defence, notarisation and attestation — over 50 legal services.',
  },
} as const;

export function servicesIndexRoute(locale: Locale) {
  const c = COPY[locale];
  return {
    metadata: buildMetadata({ locale, path: paths.services, title: c.title, description: c.description, image: 'services/legal-consultations' }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      const groups = servicesByCategory();
      const itemList = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: c.title,
        itemListElement: groups
          .flatMap((g) => g.items)
          .map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: absoluteUrl(localePath(locale, paths.service(s.slug))), name: s.title[locale] })),
      };
      return (
        <>
          <PageHero
            locale={locale}
            title={c.title}
            lead={c.lead}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: t.nav.services, path: paths.services },
            ]}
          >
            <nav aria-label={t.nav.services} className="mt-8">
              <ul className="flex flex-wrap gap-2">
                {groups.map((g) => (
                  <li key={g.category}>
                    <Link
                      href={`#${g.category}`}
                      className="hover:border-gold-400 hover:text-gold-300 inline-flex min-h-10 items-center rounded-full border border-white/30 px-4 py-1.5 text-sm font-bold"
                    >
                      {t.categories[g.category]} <span className="text-gold-400 ms-2">{g.items.length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </PageHero>
          <JsonLd data={webPageSchema(locale, paths.services, c.title, c.description)} />
          <JsonLd data={itemList} />

          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
            {groups.map((g) => (
              <section key={g.category} id={g.category} className="scroll-mt-28 py-6" aria-labelledby={`cat-${g.category}`}>
                <h2 id={`cat-${g.category}`} className="section-title">
                  {t.categories[g.category]}
                </h2>
                <div className="reveal-stagger mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {g.items.map((s, i) => (
                    <ServiceCard
                      key={s.slug}
                      href={localePath(locale, paths.service(s.slug))}
                      title={s.title[locale]}
                      imageKey={`services/${s.slug}`}
                      description={loadDoc(locale, 'services', s.slug).description}
                      cta={t.cta.learnMore}
                      priority={g.category === groups[0]!.category && i < 2}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <CtaBand locale={locale} />
        </>
      );
    },
  };
}
