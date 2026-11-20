import type { Locale } from './i18n';
import { SITE_URL } from './site';

/**
 * Paths are stored locale-neutral with a trailing slash ("/services/x/").
 * Arabic lives at the root, English under "/en".
 */
export function localePath(locale: Locale, path: string): string {
  const clean = normalizePath(path);
  if (locale === 'ar') return clean;
  return clean === '/' ? '/en/' : `/en${clean}`;
}

/** Ensure a leading slash and a trailing slash (static export uses trailingSlash: true). */
export function normalizePath(path: string): string {
  let p = path.startsWith('/') ? path : `/${path}`;
  if (!p.endsWith('/')) p += '/';
  return p.replace(/\/{2,}/g, '/');
}

/** Strip the locale prefix from a pathname: "/en/about/" → "/about/". */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const p = normalizePath(pathname || '/');
  if (p === '/en/' || p.startsWith('/en/')) {
    return { locale: 'en', path: normalizePath(p.slice(3) || '/') };
  }
  return { locale: 'ar', path: p };
}

/** The same page in the other language. */
export function switchLocalePath(pathname: string): string {
  const { locale, path } = stripLocale(pathname);
  return localePath(locale === 'ar' ? 'en' : 'ar', path);
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const paths = {
  home: '/',
  about: '/about/',
  team: '/team/',
  services: '/services/',
  service: (slug: string) => `/services/${slug}/`,
  articles: '/articles/',
  article: (slug: string) => `/articles/${slug}/`,
  mediaCenter: '/media-center/',
  news: (slug: string) => `/media-center/${slug}/`,
  contact: '/contact/',
  page: (slug: string) => `/${slug}/`,
} as const;
