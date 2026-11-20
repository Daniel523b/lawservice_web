import type { Metadata } from 'next';
import Link from 'next/link';
import { preload } from 'react-dom';
import { homeContent } from '@/content/home';
import { ContactSection } from '@/components/ContactSection';
import { HowItWorks, QuickConsult, TrustStrip } from '@/components/conversion';
import { Faq } from '@/components/Faq';
import { ArrowIcon, BuildingIcon, CheckIcon, LandmarkIcon, PhoneIcon, UsersIcon, WhatsAppIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import { ServiceCard } from '@/components/ServiceCard';
import { whatsappUrl } from '@/lib/contact-form';
import { featuredServiceSlugs, getService, loadDoc, posts, services } from '@/lib/content';
import { getImage } from '@/lib/images';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { legalServiceSchema, websiteSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';
import { business } from '@/lib/site';
import { PostCard } from './posts';

const CATEGORY_ICONS = { business: BuildingIcon, disputes: LandmarkIcon, individuals: UsersIcon } as const;

export function homeRoute(locale: Locale) {
  const c = homeContent[locale];
  return {
    metadata: buildMetadata({ locale, path: '/', title: c.seo.title, description: c.seo.description, absoluteTitle: true }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      const l = (p: string) => localePath(locale, p);
      const desktop = getImage('hero/desktop');
      const mobile = getImage('hero/mobile');
      // Start the LCP image download before CSS/JS are parsed (mobile only; desktop uses the <source>).
      preload(mobile.src, { as: 'image', fetchPriority: 'high', media: '(max-width: 767px)' });
      return (
        <>
          <JsonLd data={legalServiceSchema(locale)} />
          <JsonLd data={websiteSchema(locale)} />

          {/* Hero: one H1, static (the legacy auto-rotating slider had three H1s). */}
          <section className="bg-navy-950 relative isolate overflow-hidden text-white">
            <picture>
              <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
              <img
                src={mobile.src}
                srcSet={mobile.srcSet}
                sizes="100vw"
                width={mobile.width}
                height={mobile.height}
                alt=""
                fetchPriority="high"
                decoding="async"
                className="hero-media absolute inset-0 -z-10 h-full w-full object-cover"
              />
            </picture>
            <div aria-hidden="true" className="from-navy-950/95 via-navy-900/85 to-navy-900/60 absolute inset-0 -z-10 bg-gradient-to-b md:bg-gradient-to-l md:rtl:bg-gradient-to-r" />
            <div
              aria-hidden="true"
              className="glow-orb bg-gold-500/25 pointer-events-none absolute -z-10 h-96 w-96 rounded-full blur-3xl ltr:-left-24 rtl:-right-24 bottom-0"
            />
            <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-12 md:min-h-[640px] md:gap-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_400px] lg:px-6">
              <div>
              <p className="anim-in text-gold-400 text-base font-bold md:text-lg">{c.hero.eyebrow}</p>
              <h1 className="anim-slide font-display mt-3 max-w-3xl text-[1.75rem] leading-[1.3] font-extrabold md:mt-4 md:text-5xl md:leading-[1.2]">
                {c.hero.title}
              </h1>
              <span aria-hidden="true" className="anim-line from-gold-500 to-gold-300 mt-5 block md:mt-6 h-1 w-24 rounded-full bg-gradient-to-r" />
              <p className="anim-in mt-4 max-w-2xl text-base leading-8 text-white/85 md:mt-5 md:text-lg" style={{ '--d': '120ms' } as React.CSSProperties}>
                {c.hero.lead}
              </p>
              <ul className="anim-in mt-5 hidden max-w-2xl gap-2 sm:grid md:mt-6" style={{ '--d': '220ms' } as React.CSSProperties}>
                {c.hero.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-white/90">
                    <CheckIcon className="text-gold-400 shrink-0" /> {h}
                  </li>
                ))}
              </ul>
              <div className="anim-in mt-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap md:mt-8" style={{ '--d': '320ms' } as React.CSSProperties} data-track-location="hero">
                <Link href="#contact-form" data-track="consultation_cta_click" className="btn btn-gold shine">
                  {t.cta.consult}
                </Link>
                <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                  <WhatsAppIcon /> {t.cta.whatsapp}
                </a>
                <a href={`tel:${business.phone}`} className="btn btn-outline-light hidden sm:inline-flex">
                  <PhoneIcon /> <span dir="ltr">{business.phoneDisplay}</span>
                </a>
              </div>
              </div>
              <QuickConsult locale={locale} />
            </div>
          </section>

          {/* Practice-area ticker (real service names; pauses on hover/focus; static under reduced motion). */}
          <section aria-label={t.nav.services} className="border-gold-500/20 bg-navy-950 border-y py-4 text-white">
            <div className="marquee overflow-hidden">
              <div className="marquee-track">
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 items-center">
                    {services.slice(0, 24).map((s) => (
                      <li key={s.slug} className="flex items-center">
                        <Link
                          href={l(paths.service(s.slug))}
                          tabIndex={copy === 1 ? -1 : undefined}
                          className="hover:text-gold-300 px-5 text-sm font-bold whitespace-nowrap text-white/75 transition-colors md:text-base"
                        >
                          {s.title[locale]}
                        </Link>
                        <span aria-hidden="true" className="bg-gold-500 h-1.5 w-1.5 rotate-45" />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </section>

          <TrustStrip locale={locale} />

          {/* Intro + client categories */}
          <section className="bg-navy-900 text-white">
            <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-6">
              <div className="reveal mx-auto max-w-3xl md:text-center">
                <h2 className="font-display text-gold-300 text-3xl font-bold md:text-4xl">{c.intro.title}</h2>
                {c.intro.paragraphs.map((p, i) => (
                  <p key={p} className={`mt-4 text-base leading-8 text-white/80 md:mt-5 md:block md:text-lg ${i > 0 ? 'hidden' : ''}`}>
                    {p}
                  </p>
                ))}
              </div>
              <ul className="reveal-stagger mt-8 grid gap-3 sm:grid-cols-3 md:mt-12 md:gap-4">
                {c.categories.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.anchor];
                  return (
                    <li key={cat.anchor}>
                      <Link
                        href={`${l(paths.services)}#${cat.anchor}`}
                        className="group bg-navy-800/60 hover:border-gold-500 flex items-center gap-4 rounded-2xl border border-white/10 p-4 transition md:p-5-[border-color,transform] duration-300 hover:-translate-y-1"
                      >
                        <span className="bg-gold-500/15 text-gold-300 group-hover:bg-gold-500 group-hover:text-navy-950 grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl transition-colors md:h-14 md:w-14 md:text-3xl duration-300">
                          <Icon />
                        </span>
                        <span className="text-lg font-bold">{cat.title}</span>
                        <ArrowIcon className="text-gold-400 ms-auto opacity-60 transition-opacity group-hover:opacity-100" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* Featured services */}
          <section className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="section-title">{c.servicesTitle}</h2>
              <Link href={l(paths.services)} className="text-navy-800 hover:text-gold-700 inline-flex items-center gap-2 font-bold">
                {t.cta.viewAllServices} <ArrowIcon />
              </Link>
            </div>
            <div className="reveal-stagger mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {featuredServiceSlugs.map((slug) => {
                const s = getService(slug)!;
                return (
                  <ServiceCard
                    key={slug}
                    href={l(paths.service(slug))}
                    title={s.title[locale]}
                    imageKey={`services/${slug}`}
                    description={loadDoc(locale, 'services', slug).description}
                    cta={t.cta.learnMore}
                  />
                );
              })}
            </div>
          </section>

          {/* About */}
          <section className="bg-white">
            <div className="reveal-stagger mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:gap-10 md:py-16 lg:grid-cols-2 lg:px-6">
              <ResponsiveImage
                imageKey="home/about"
                alt=""
                sizes="(min-width: 1024px) 600px, 100vw"
                className="aspect-[16/10] w-full rounded-3xl object-cover shadow-[var(--shadow-lift)] sm:aspect-square lg:aspect-[4/5]"
              />
              <div>
                <h2 className="section-title">{c.about.title}</h2>
                <p className="text-ink/85 mt-5 hidden text-lg leading-8 md:block">{c.intro.paragraphs[0]}</p>
                <p className="text-ink/85 mt-4 leading-8">{c.about.lead}</p>
                <details className="group mt-4">
                  <summary className="text-navy-800 decoration-gold-500 inline-flex cursor-pointer font-bold underline decoration-2 underline-offset-4">
                    <span className="group-open:hidden">{t.cta.readMore}</span>
                    <span className="hidden group-open:inline">{locale === 'ar' ? 'إخفاء' : 'Show less'}</span>
                  </summary>
                  <div className="mt-4 space-y-4">
                    {c.about.sections.map((s) => (
                      <div key={s.text}>
                        {s.heading ? <h3 className="text-navy-900 text-lg font-bold">{s.heading}</h3> : null}
                        <p className="text-ink/85 mt-1 leading-8">{s.text}</p>
                      </div>
                    ))}
                  </div>
                </details>
                <Link href={l(paths.about)} className="btn btn-navy mt-6">
                  {t.cta.aboutUs}
                </Link>
              </div>
            </div>
          </section>

          {/* Values */}
          <section className="bg-navy-900 text-white">
            <div className="reveal-stagger mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 md:gap-10 md:py-16 lg:grid-cols-2 lg:px-6">
              <div>
                <h2 className="font-display text-gold-300 text-3xl font-bold md:text-4xl">{c.values.title}</h2>
                <p className="mt-5 text-lg leading-8">{c.values.lead}</p>
                <p className="mt-4 leading-8 text-white/75">{c.values.text}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href={l(paths.team)} className="btn btn-outline-light">
                    {t.nav.team}
                  </Link>
                  <Link href={`${l(paths.contact)}#contact-form`} data-track="consultation_cta_click" data-track-location="values" className="btn btn-gold">
                    {t.cta.consult}
                  </Link>
                </div>
              </div>
              <ResponsiveImage
                imageKey="home/partner"
                alt=""
                sizes="(min-width: 1024px) 600px, 100vw"
                className="border-gold-500 hidden aspect-[4/3] w-full rounded-3xl border-2 object-cover sm:block"
              />
            </div>
          </section>

          {/* FAQ */}
          <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:px-6">
            <ResponsiveImage
              imageKey="home/faq"
              alt=""
              sizes="(min-width: 1024px) 480px, 100vw"
              className="hidden aspect-square w-full rounded-3xl object-cover shadow-[var(--shadow-card)] lg:block"
            />
            <div className="reveal lg:-mt-10">
              <Faq title={c.faq.title} items={c.faq.items} name="home-faq" />
            </div>
          </section>

          {/* Articles & news */}
          <section className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="section-title">
                  {c.articlesTitle} · {c.newsTitle}
                </h2>
                <div className="flex flex-wrap gap-4">
                  <Link href={l(paths.articles)} className="text-navy-800 hover:text-gold-700 inline-flex items-center gap-2 font-bold">
                    {t.cta.allArticles} <ArrowIcon />
                  </Link>
                  <Link href={l(paths.mediaCenter)} className="text-navy-800 hover:text-gold-700 inline-flex items-center gap-2 font-bold">
                    {t.cta.allNews} <ArrowIcon />
                  </Link>
                </div>
              </div>
              <div className="reveal-stagger mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {posts.slice(0, 6).map((p) => (
                  <PostCard key={p.slug} locale={locale} post={p} />
                ))}
              </div>
            </div>
          </section>

          <HowItWorks locale={locale} />
          <ContactSection locale={locale} pageTitle={c.seo.title} location="home_contact" />
        </>
      );
    },
  };
}
