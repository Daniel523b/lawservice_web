import type { Metadata } from 'next';
import { type Locale, localeMeta } from './i18n';
import { absoluteUrl, localePath } from './routes';
import { business } from './site';
import { getImage, hasImage } from './images';
import { truncate } from './markdown';

interface PageSeo {
  locale: Locale;
  /** Locale-neutral path, e.g. "/services/arbitration/". */
  path: string;
  title: string;
  description: string;
  /** Image key from lib/generated/images.json. */
  image?: string;
  type?: 'website' | 'article';
  /** Use the title as-is (home page) instead of appending the firm name. */
  absoluteTitle?: boolean;
  noindex?: boolean;
}

export function pageTitle(locale: Locale, title: string): string {
  const brand = business.shortName[locale];
  return title.includes(brand) ? title : `${title} | ${brand}`;
}

/** hreflang alternates: both languages exist for every page by construction. */
export function alternates(path: string) {
  return {
    canonical: undefined as string | undefined,
    languages: {
      ar: absoluteUrl(localePath('ar', path)),
      en: absoluteUrl(localePath('en', path)),
      'x-default': absoluteUrl(localePath('ar', path)),
    },
  };
}

export function buildMetadata(seo: PageSeo): Metadata {
  const url = absoluteUrl(localePath(seo.locale, seo.path));
  const title = seo.absoluteTitle ? seo.title : pageTitle(seo.locale, seo.title);
  const description = truncate(seo.description, 160);
  const img = seo.image && hasImage(seo.image) ? getImage(seo.image) : null;
  const ogImage = img
    ? { url: absoluteUrl(img.src), width: img.width, height: img.height, alt: seo.title }
    : { url: absoluteUrl('/og-default.jpg'), width: 1200, height: 630, alt: business.name[seo.locale] };
  const alt = alternates(seo.path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: alt.languages },
    robots: seo.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: seo.type ?? 'website',
      url,
      title,
      description,
      siteName: business.name[seo.locale],
      locale: localeMeta[seo.locale].ogLocale,
      alternateLocale: [localeMeta[seo.locale === 'ar' ? 'en' : 'ar'].ogLocale],
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@lawservice_ae',
      title,
      description,
      images: [ogImage.url],
    },
  };
}
