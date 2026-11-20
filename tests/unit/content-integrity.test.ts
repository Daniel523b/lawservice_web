/**
 * Guards against content regressions: missing translations, Arabic text in
 * English pages, leaked editor notes, broken internal links, and an
 * incomplete legacy redirect map.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sitemapPaths } from '@/app/sitemap';
import { contentPages, loadDoc, posts, services } from '@/lib/content';
import { hasImage } from '@/lib/images';
import { locales } from '@/lib/i18n';
import { localePath } from '@/lib/routes';
import { homeContent } from '@/content/home';
import redirects from '@/content/legacy-redirects.json';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const ARABIC = /[؀-ۿ]/;
const allDocs = () =>
  locales.flatMap((l) => [
    ...services.map((s) => ({ l, c: 'services', slug: s.slug })),
    ...contentPages.map((p) => ({ l, c: 'pages', slug: p.slug })),
    ...['about', 'contact', 'team'].map((slug) => ({ l, c: 'pages', slug })),
    ...posts.map((p) => ({ l, c: p.kind === 'article' ? 'articles' : 'news', slug: p.slug })),
  ]);

describe('registry', () => {
  it('has all 53 legacy services with unique slugs and both titles', () => {
    expect(services).toHaveLength(53);
    expect(new Set(services.map((s) => s.slug)).size).toBe(53);
    expect(services.map((s) => s.id)).toEqual(Array.from({ length: 53 }, (_, i) => i + 1));
    for (const s of services) {
      expect(s.title.ar).toMatch(ARABIC);
      expect(s.title.en).not.toMatch(ARABIC);
      expect(hasImage(`services/${s.slug}`), s.slug).toBe(true);
    }
  });
});

describe('every page exists in both languages', () => {
  it.each(allDocs().map((d) => [`${d.l}/${d.c}/${d.slug}`, d]))('%s', (_, d) => {
    const doc = loadDoc(d.l, d.c, d.slug);
    expect(doc.title.length).toBeGreaterThan(2);
    expect(doc.description.length).toBeGreaterThan(40);
    expect(doc.blocks.length).toBeGreaterThan(0);
    const text = JSON.stringify(doc);
    if (d.l === 'en') expect(text, 'Arabic text in English content').not.toMatch(ARABIC);
    else expect(doc.title).toMatch(ARABIC);
  });
});

describe('content hygiene', () => {
  const NOTES = [/ايقونة المزيد/, /الصفحه المحولة/, /بعد ذالك/, /طبعا هيظهر/, /عاوز نفس التصميم/, /ضيف هذه الصورة/, /تفاصيل الخدمة/, /عنوان المقال/, /\(CTA\)/, /lorem ipsum/i];
  it('contains no leaked editor notes or placeholders', () => {
    for (const d of allDocs()) {
      const raw = fs.readFileSync(path.join(ROOT, 'content', d.l, d.c, `${d.slug}.md`), 'utf8');
      for (const re of NOTES) expect(raw, `${d.l}/${d.c}/${d.slug} matches ${re}`).not.toMatch(re);
    }
  });

  it('home content is complete in English', () => {
    expect(JSON.stringify(homeContent.en)).not.toMatch(ARABIC);
    expect(homeContent.ar.faq.items).toHaveLength(homeContent.en.faq.items.length);
  });

  it('meta descriptions are unique per language', () => {
    for (const l of locales) {
      const seen = new Map<string, string>();
      for (const d of allDocs().filter((x) => x.l === l)) {
        const desc = loadDoc(d.l, d.c, d.slug).description;
        expect(seen.get(desc), `duplicate description: ${d.slug} and ${seen.get(desc)}`).toBeUndefined();
        seen.set(desc, d.slug);
      }
    }
  });

  it('all internal links in content point to real pages', () => {
    const valid = new Set(sitemapPaths().flatMap((p) => locales.map((l) => localePath(l, p))));
    for (const d of allDocs()) {
      const raw = fs.readFileSync(path.join(ROOT, 'content', d.l, d.c, `${d.slug}.md`), 'utf8');
      for (const m of raw.matchAll(/\]\((\/[^)\s#]*)/g)) expect(valid.has(m[1]!), `${d.slug}: ${m[1]}`).toBe(true);
    }
  });
});

describe('legacy redirects', () => {
  const legacyHtml = [
    ...fs.readdirSync(path.join(ROOT, 'legacy')).filter((f) => f.endsWith('.html')).map((f) => `/${f}`),
    ...fs.readdirSync(path.join(ROOT, 'legacy', 'services')).map((f) => `/services/${f}`),
    '/en/index.html',
  ];
  const map = new Map(redirects.map((r) => [r.from, r.to]));

  it('covers every legacy HTML page (73)', () => {
    expect(legacyHtml).toHaveLength(73);
    for (const u of legacyHtml) expect(map.has(u), u).toBe(true);
  });

  it('points only at real pages, without chains', () => {
    const valid = new Set(sitemapPaths().flatMap((p) => locales.map((l) => localePath(l, p))));
    for (const r of redirects) {
      expect(valid.has(r.to), r.to).toBe(true);
      expect(map.has(r.to), `chain via ${r.to}`).toBe(false);
    }
  });
});
