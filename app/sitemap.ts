import type { MetadataRoute } from 'next';
import { contentPages, posts, services } from '@/lib/content';
import { absoluteUrl, localePath, paths } from '@/lib/routes';

export const dynamic = 'force-static';

/** Every indexable page in both languages, with hreflang alternates. */
export function sitemapPaths(): string[] {
  return [
    '/',
    paths.about,
    paths.team,
    paths.services,
    paths.contact,
    paths.articles,
    paths.mediaCenter,
    ...services.map((s) => paths.service(s.slug)),
    ...contentPages.map((p) => paths.page(p.slug)),
    ...posts.map((p) => (p.kind === 'article' ? paths.article(p.slug) : paths.news(p.slug))),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().flatMap((path) => {
    const languages = { ar: absoluteUrl(localePath('ar', path)), en: absoluteUrl(localePath('en', path)) };
    return (['ar', 'en'] as const).map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : path.startsWith('/services/') ? 0.8 : 0.6,
      alternates: { languages },
    }));
  });
}
