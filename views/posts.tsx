import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactSection } from '@/components/ContactSection';
import { CtaBand } from '@/components/CtaBand';
import { TopicCta } from '@/components/conversion';
import { ArrowIcon } from '@/components/icons';
import { JsonLd } from '@/components/JsonLd';
import { PageHero } from '@/components/PageHero';
import { Prose } from '@/components/Prose';
import { ResponsiveImage } from '@/components/ResponsiveImage';
import { ReadingProgress } from '@/components/ReadingProgress';
import { ServiceCard } from '@/components/ServiceCard';
import { getPost, getService, loadDoc, type Post, posts } from '@/lib/content';
import { getImage } from '@/lib/images';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { articleSchema, webPageSchema } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';

type Kind = Post['kind'];

const INDEX_COPY = {
  article: {
    ar: {
      title: 'المقالات والمدونات القانونية',
      description: 'مقالات قانونية من مكتب جاسم الحمادي للمحاماة تشرح أحكام القانون الإماراتي في القضايا الجزائية والمدنية ووسائل التواصل الاجتماعي وغيرها.',
    },
    en: {
      title: 'Legal articles and insights',
      description: 'Legal articles by Jasem Alhammadi Advocates explaining UAE law on criminal and civil claims, social media and other topics.',
    },
  },
  news: {
    ar: {
      title: 'المركز الإعلامي',
      description: 'أخبار ومستجدات قانونية من مكتب جاسم الحمادي للمحاماة: القروض البنكية، بدل الخدمات في دبي، الذكاء الاصطناعي، والإعلانات القضائية في الإمارات.',
    },
    en: {
      title: 'Media Center',
      description: 'Legal news and updates from Jasem Alhammadi Advocates: bank loans, Dubai service charges, artificial intelligence and judicial notifications in the UAE.',
    },
  },
} as const;

const indexPath = (kind: Kind) => (kind === 'article' ? paths.articles : paths.mediaCenter);
const postPath = (kind: Kind, slug: string) => (kind === 'article' ? paths.article(slug) : paths.news(slug));
const collection = (kind: Kind) => (kind === 'article' ? 'articles' : 'news');

export function PostCard({ locale, post }: { locale: Locale; post: Post }) {
  const t = getDictionary(locale);
  const doc = loadDoc(locale, collection(post.kind), post.slug);
  return (
    <Link
      href={localePath(locale, postPath(post.kind, post.slug))}
      className="card-gold group border-navy-900/10 hover:border-gold-500/60 flex h-full flex-row overflow-hidden rounded-2xl border bg-white shadow-[var(--shadow-card)] transition-[box-shadow,transform] duration-300 sm:flex-col hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="bg-navy-100 aspect-square w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-auto">
        <ResponsiveImage imageKey={post.image} alt="" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 112px" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:justify-start sm:p-5">
        <p className="eyebrow text-xs sm:text-sm">{post.kind === 'article' ? t.nav.articles : t.nav.news}</p>
        <h3 className="text-navy-900 mt-1 line-clamp-3 text-base leading-snug font-bold sm:mt-2 sm:line-clamp-none sm:text-lg">{doc.title}</h3>
        <p className="text-muted mt-2 hidden text-[0.95rem] leading-7 sm:line-clamp-3">{doc.description}</p>
        <span className="text-gold-700 hidden items-center gap-2 pt-4 text-sm font-bold sm:mt-auto sm:inline-flex">
          {t.cta.readMore} <ArrowIcon />
        </span>
      </div>
    </Link>
  );
}

export function postsIndexRoute(locale: Locale, kind: Kind) {
  const c = INDEX_COPY[kind][locale];
  const path = indexPath(kind);
  return {
    metadata: buildMetadata({ locale, path, title: c.title, description: c.description, image: kind === 'article' ? 'pages/articles' : 'pages/media-center' }) as Metadata,
    Page() {
      const t = getDictionary(locale);
      const items = posts.filter((p) => p.kind === kind);
      const other = posts.filter((p) => p.kind !== kind);
      return (
        <>
          <PageHero
            locale={locale}
            title={c.title}
            lead={c.description}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: c.title, path },
            ]}
          />
          <JsonLd data={webPageSchema(locale, path, c.title, c.description)} />
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
            <div className="reveal-stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <PostCard key={p.slug} locale={locale} post={p} />
              ))}
            </div>
            <section className="mt-16" aria-labelledby="other-posts">
              <h2 id="other-posts" className="section-title">
                {kind === 'article' ? t.nav.news : t.nav.articles}
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {other.map((p) => (
                  <PostCard key={p.slug} locale={locale} post={p} />
                ))}
              </div>
            </section>
          </div>
          <CtaBand locale={locale} />
        </>
      );
    },
  };
}

type Params = { params: Promise<{ slug: string }> };

export function postRoute(locale: Locale, kind: Kind) {
  return {
    generateStaticParams: () => posts.filter((p) => p.kind === kind).map((p) => ({ slug: p.slug })),

    async generateMetadata({ params }: Params): Promise<Metadata> {
      const { slug } = await params;
      const post = getPost(slug, kind);
      if (!post) return {};
      const doc = loadDoc(locale, collection(kind), slug);
      return buildMetadata({ locale, path: postPath(kind, slug), title: doc.title, description: doc.description, image: post.image, type: 'article' });
    },

    async Page({ params }: Params) {
      const { slug } = await params;
      const post = getPost(slug, kind);
      if (!post) notFound();
      const t = getDictionary(locale);
      const doc = loadDoc(locale, collection(kind), slug);
      const path = postPath(kind, slug);
      const indexTitle = INDEX_COPY[kind][locale].title;
      const related = post.related.map((s) => getService(s)).filter((s) => s !== undefined);

      return (
        <>
          <PageHero
            locale={locale}
            title={doc.title}
            eyebrow={kind === 'article' ? t.nav.articles : t.nav.news}
            breadcrumbLabel={t.nav.breadcrumb}
            crumbs={[
              { name: t.nav.home, path: '/' },
              { name: indexTitle, path: indexPath(kind) },
              { name: doc.title, path },
            ]}
          />
          <ReadingProgress />
          <JsonLd data={articleSchema(locale, path, doc.title, doc.description, getImage(post.image).src)} />
          <article className="mx-auto max-w-3xl px-4 py-12 lg:px-6">
            <ResponsiveImage
              imageKey={post.image}
              alt={doc.title}
              sizes="(min-width: 768px) 720px, 100vw"
              className="mb-8 aspect-[16/9] w-full rounded-2xl object-cover shadow-[var(--shadow-card)]"
              priority
            />
            <Prose blocks={doc.blocks} faqTitle={t.faq} />
            <TopicCta locale={locale} topic={doc.title} />
          </article>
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
          <ContactSection locale={locale} pageTitle={doc.title} location="article_page" />
        </>
      );
    },
  };
}
