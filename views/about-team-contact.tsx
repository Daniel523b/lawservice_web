import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactSection } from '@/components/ContactSection';
import { CtaBand } from '@/components/CtaBand';
import { HowItWorks } from '@/components/conversion';
import { ArrowIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/PageHero';
import { Prose } from '@/components/Prose';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import { loadDoc, team } from '@/lib/content';
import { getImage } from '@/lib/images';
import { getDictionary, type Locale } from '@/lib/i18n';
import { absoluteUrl, localePath, paths } from '@/lib/routes';
import { personSchema, webPageSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';
import { business } from '@/lib/site';

export function aboutRoute(locale: Locale) {
  const doc = loadDoc(locale, 'pages', 'about');
  return {
    metadata: buildMetadata({ locale, path: paths.about, title: doc.title, description: doc.description, image: 'pages/about' }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: doc.title, path: paths.about },
            ]}
          />
          <JsonLd data={{ ...webPageSchema(locale, paths.about, doc.title, doc.description), '@type': 'AboutPage' }} />
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-6">
            <div className="min-w-0">
              <Prose blocks={doc.blocks} faqTitle={t.faq} />
            </div>
            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <ResponsiveImage imageKey="pages/about" alt="" sizes="340px" className="aspect-square w-full rounded-2xl object-cover" priority />
              <Link href={localePath(locale, paths.team)} className="btn btn-navy w-full">
                {t.nav.team} <ArrowIcon />
              </Link>
              <Link href={localePath(locale, paths.services)} className="btn btn-gold w-full">
                {t.cta.viewAllServices}
              </Link>
            </aside>
          </div>
          <CtaBand locale={locale} />
          <ContactSection locale={locale} pageTitle={doc.title} location="about_page" />
        </>
      );
    },
  };
}

export function teamRoute(locale: Locale) {
  const doc = loadDoc(locale, 'pages', 'team');
  return {
    metadata: buildMetadata({ locale, path: paths.team, title: doc.title, description: doc.description, image: 'team/jassim-al-hammadi' }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      const people = team.map((m) => personSchema(locale, m.name[locale], m.role[locale], m.image ? getImage(m.image).src : undefined));
      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            lead={t.team.intro}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: doc.title, path: paths.team },
            ]}
          />
          <JsonLd
            data={{
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: doc.title,
              url: absoluteUrl(localePath(locale, paths.team)),
              itemListElement: people.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: p })),
            }}
          />
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((m, i) => (
                <li key={m.id} className="border-navy-900/10 overflow-hidden rounded-2xl border bg-white shadow-[var(--shadow-card)]">
                  <div className="bg-navy-900 aspect-[4/5] overflow-hidden">
                    {m.image ? (
                      <ResponsiveImage
                        imageKey={m.image}
                        alt={m.name[locale]}
                        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                        className="h-full w-full object-cover object-top"
                        priority={i < 2}
                      />
                    ) : (
                      <div className="text-gold-400 grid h-full w-full place-items-center" aria-hidden="true">
                        <span className="border-gold-500/50 font-display grid h-28 w-28 place-items-center rounded-full border-2 text-5xl font-bold">
                          {m.name[locale].trim().charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 text-center">
                    <h2 className="text-navy-900 text-xl font-bold">{m.name[locale]}</h2>
                    <p className="text-gold-700 mt-1 font-medium">{m.role[locale]}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mx-auto mt-12 max-w-3xl">
              <Prose blocks={doc.blocks} faqTitle={t.faq} />
            </div>
          </div>
          <CtaBand locale={locale} />
        </>
      );
    },
  };
}

export function contactRoute(locale: Locale) {
  const doc = loadDoc(locale, 'pages', 'contact');
  return {
    metadata: buildMetadata({ locale, path: paths.contact, title: doc.title, description: doc.description, image: 'pages/contact' }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: doc.title, path: paths.contact },
            ]}
          />
          <JsonLd data={{ ...webPageSchema(locale, paths.contact, doc.title, doc.description), '@type': 'ContactPage' }} />
          <ContactSection locale={locale} pageTitle={doc.title} location="contact_page" />
          <HowItWorks locale={locale} />
          <div className="mx-auto max-w-3xl px-4 py-12 lg:px-6">
            <Prose blocks={doc.blocks} faqTitle={t.faq} />
            <p className="mt-8 text-sm">
              <span className="text-muted">{business.name[locale]}</span>
            </p>
          </div>
        </>
      );
    },
  };
}
