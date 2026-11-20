/**
 * schema.org JSON-LD builders. Only verified business information is used:
 * no ratings, reviews, awards, founding dates or prices are asserted.
 */
import type { Locale } from './i18n';
import { absoluteUrl, localePath } from './routes';
import { business } from './site';

const ORG_ID = absoluteUrl('/#organization');

export function legalServiceSchema(locale: Locale) {
  const dubai = business.offices.find((o) => o.schema)?.schema;
  return {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    '@id': ORG_ID,
    name: business.name[locale],
    alternateName: [business.name[locale === 'ar' ? 'en' : 'ar'], 'Jasem Alhammadi Law Firm and Legal Consultations'],
    url: absoluteUrl(localePath(locale, '/')),
    logo: absoluteUrl('/icon-512.png'),
    image: absoluteUrl('/og-default.jpg'),
    telephone: business.phone,
    email: business.email,
    areaServed: { '@type': 'Country', name: 'United Arab Emirates' },
    knowsLanguage: ['ar', 'en'],
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: business.hours.days.map((d) => `https://schema.org/${d}`),
      opens: business.hours.opens,
      closes: business.hours.closes,
    },
    ...(dubai ? { address: { '@type': 'PostalAddress', ...dubai } } : {}),
    hasMap: business.mapUrl,
    sameAs: business.social.map((s) => s.url),
  };
}

export function websiteSchema(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl(`${localePath(locale, '/')}#website`),
    url: absoluteUrl(localePath(locale, '/')),
    name: business.name[locale],
    inLanguage: locale,
    publisher: { '@id': ORG_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(locale: Locale, crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(localePath(locale, c.path)),
    })),
  };
}

export function webPageSchema(locale: Locale, path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: absoluteUrl(localePath(locale, path)),
    name,
    description,
    inLanguage: locale,
    isPartOf: { '@id': absoluteUrl(`${localePath(locale, '/')}#website`) },
    publisher: { '@id': ORG_ID },
  };
}

export function serviceSchema(locale: Locale, path: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: absoluteUrl(localePath(locale, path)),
    serviceType: name,
    inLanguage: locale,
    areaServed: { '@type': 'Country', name: 'United Arab Emirates' },
    provider: { '@id': ORG_ID },
  };
}

/** Legacy articles carry no publication dates, so none are asserted. */
export function articleSchema(locale: Locale, path: string, headline: string, description: string, image: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: headline.slice(0, 110),
    description,
    image: [absoluteUrl(image)],
    inLanguage: locale,
    mainEntityOfPage: absoluteUrl(localePath(locale, path)),
    author: { '@id': ORG_ID, '@type': 'Organization', name: business.name[locale] },
    publisher: { '@id': ORG_ID },
  };
}

export function personSchema(locale: Locale, name: string, jobTitle: string, image?: string) {
  return {
    '@type': 'Person',
    name,
    jobTitle,
    ...(image ? { image: absoluteUrl(image) } : {}),
    worksFor: { '@id': ORG_ID },
  };
}

/**
 * Serialise JSON-LD safely for embedding in a <script> element: characters that
 * could end the script element or break the JS parser are emitted as unicode
 * escape sequences (backslash-u plus 4 hex digits), which JSON parsers decode back.
 */
const UNSAFE = new RegExp('[<>&' + String.fromCharCode(0x2028, 0x2029) + ']', 'g');
const BACKSLASH = String.fromCharCode(92);

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(UNSAFE, (c) => BACKSLASH + 'u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
