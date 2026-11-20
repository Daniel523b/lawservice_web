/**
 * Crawls every URL in the sitemap (both languages) over HTTP and checks the
 * served HTML: status, lang/dir, single H1, title/description, canonical,
 * hreflang, structured data, and that internal links resolve.
 */
import { expect, test } from '@playwright/test';
import { parse } from 'node-html-parser';
import redirects from '../../content/legacy-redirects.json';

const ORIGIN = 'https://lawservice.ae';
const ARABIC = /[؀-ۿ]/;

async function sitemapUrls(request: import('@playwright/test').APIRequestContext) {
  const xml = await (await request.get('/sitemap.xml')).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(ORIGIN, ''));
}

test('sitemap lists every page in both languages', async ({ request }) => {
  const urls = await sitemapUrls(request);
  expect(urls.length).toBe(148); // 74 pages × 2 languages
  expect(urls.filter((u) => u.startsWith('/en/')).length).toBe(74);
  expect(urls.filter((u) => /^\/(en\/)?services\/[^/]+\/$/.test(u)).length).toBe(106);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  expect(robots).not.toMatch(/Disallow: \/\s*$/m);
});

test('every sitemap page is valid and SEO-complete', async ({ request }) => {
  test.setTimeout(180_000);
  const urls = await sitemapUrls(request);
  const known = new Set(urls);
  const titles = new Map<string, string>();
  const problems: string[] = [];

  for (const url of urls) {
    const res = await request.get(url, { maxRedirects: 0 });
    if (res.status() !== 200) {
      problems.push(`${url}: status ${res.status()}`);
      continue;
    }
    const doc = parse(await res.text());
    const en = url.startsWith('/en/');
    const html = doc.querySelector('html')!;
    if (html.getAttribute('lang') !== (en ? 'en' : 'ar')) problems.push(`${url}: lang`);
    if (html.getAttribute('dir') !== (en ? 'ltr' : 'rtl')) problems.push(`${url}: dir`);

    const h1s = doc.querySelectorAll('h1');
    if (h1s.length !== 1) problems.push(`${url}: ${h1s.length} h1`);

    const title = doc.querySelector('title')?.text ?? '';
    if (title.length < 10) problems.push(`${url}: title "${title}"`);
    if (titles.has(title)) problems.push(`${url}: duplicate title with ${titles.get(title)}`);
    titles.set(title, url);

    const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
    if (desc.length < 50 || desc.length > 160) problems.push(`${url}: description length ${desc.length}`);
    if (en && (ARABIC.test(title) || ARABIC.test(desc))) problems.push(`${url}: Arabic in English metadata`);

    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    if (canonical !== ORIGIN + url) problems.push(`${url}: canonical ${canonical}`);
    const alt = (l: string) => doc.querySelector(`link[rel="alternate"][hreflang="${l}"]`)?.getAttribute('href');
    const arPath = en ? url.replace(/^\/en/, '') || '/' : url;
    if (alt('ar') !== ORIGIN + arPath || alt('en') !== ORIGIN + (arPath === '/' ? '/en/' : '/en' + arPath) || !alt('x-default'))
      problems.push(`${url}: hreflang`);
    if (doc.querySelector('meta[name="robots"]')?.getAttribute('content')?.includes('noindex')) problems.push(`${url}: noindex`);
    if (!doc.querySelector('meta[property="og:title"]')) problems.push(`${url}: og:title`);

    const ld = doc.querySelectorAll('script[type="application/ld+json"]').map((s) => JSON.parse(s.text));
    if (!ld.length) problems.push(`${url}: no JSON-LD`);
    if (url !== '/' && url !== '/en/' && !ld.some((d) => d['@type'] === 'BreadcrumbList')) problems.push(`${url}: no breadcrumb`);

    // English pages: no Arabic in the main content (the language switcher label is the only allowed exception).
    if (en) {
      const mainEl = doc.querySelector('main')!;
      mainEl.querySelectorAll('script').forEach((s) => s.remove());
      const main = mainEl.text;
      if (ARABIC.test(main)) problems.push(`${url}: Arabic text in <main>`);
    }

    for (const a of doc.querySelectorAll('a[href^="/"]')) {
      const href = a.getAttribute('href')!.split('#')[0]!;
      if (href && !known.has(href)) problems.push(`${url}: link to unknown page ${href}`);
    }
    for (const a of doc.querySelectorAll('a[target="_blank"]')) {
      if (!/noopener/.test(a.getAttribute('rel') ?? '')) problems.push(`${url}: target=_blank without noopener`);
    }
    for (const img of doc.querySelectorAll('img')) {
      if (img.getAttribute('alt') === undefined) problems.push(`${url}: img without alt`);
      if (!img.getAttribute('width') || !img.getAttribute('height')) problems.push(`${url}: img without dimensions`);
    }
  }
  expect(problems).toEqual([]);
});

test('legacy URLs redirect permanently in one hop', async ({ request }) => {
  for (const r of redirects) {
    const res = await request.get(r.from, { maxRedirects: 0 });
    expect(res.status(), r.from).toBe(301);
    const loc = res.headers()['location']!;
    expect(loc, r.from).toBe(r.to);
    const final = await request.get(loc, { maxRedirects: 0 });
    expect(final.status(), `${r.to} must not redirect again`).toBe(200);
  }
});

test('trailing slash and index.html normalisation', async ({ request }) => {
  const a = await request.get('/en/services', { maxRedirects: 0 });
  expect(a.status()).toBe(301);
  expect(a.headers()['location']).toBe('/en/services/');
  const b = await request.get('/en/about/index.html', { maxRedirects: 0 });
  expect(b.status()).toBe(301);
  expect(b.headers()['location']).toBe('/en/about/');
});

test('unknown URLs return a real 404 with the bilingual page', async ({ request }) => {
  for (const u of ['/does-not-exist/', '/en/nope/', '/article2.html', '/services/service-99.html', '/404/']) {
    const res = await request.get(u, { maxRedirects: 0 });
    expect(res.status(), u).toBe(404);
    const body = await res.text();
    expect(body).toContain('الصفحة غير موجودة');
    expect(body).toContain('Page not found');
    expect(body).toMatch(/noindex/);
  }
});

test('security headers are present', async ({ request }) => {
  const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toContain("frame-ancestors 'self'");
  expect(h['content-security-policy']).toContain("object-src 'none'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['x-frame-options']).toBe('SAMEORIGIN');
  expect(h['permissions-policy']).toContain('camera=()');
});

test('hidden files and the legacy snapshot are not served', async ({ request }) => {
  expect((await request.get('/.htaccess')).status()).toBe(403);
  expect((await request.get('/legacy/index.html')).status()).toBe(404);
  expect((await request.get('/content/LEGAL_REVIEW.md')).status()).toBe(404);
});
