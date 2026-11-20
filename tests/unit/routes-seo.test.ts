import { describe, expect, it } from 'vitest';
import { localePath, normalizePath, stripLocale, switchLocalePath } from '@/lib/routes';
import { serializeJsonLd } from '@/lib/schema';
import { buildMetadata } from '@/lib/seo';

describe('routes', () => {
  it('builds locale paths with trailing slashes', () => {
    expect(localePath('ar', '/services/arbitration')).toBe('/services/arbitration/');
    expect(localePath('en', '/')).toBe('/en/');
    expect(localePath('en', 'about')).toBe('/en/about/');
    expect(normalizePath('//a//b')).toBe('/a/b/');
  });

  it('switches language while keeping the page', () => {
    expect(switchLocalePath('/services/arbitration/')).toBe('/en/services/arbitration/');
    expect(switchLocalePath('/en/services/arbitration')).toBe('/services/arbitration/');
    expect(switchLocalePath('/en')).toBe('/');
    expect(switchLocalePath('/')).toBe('/en/');
    // "/english/" is not the English prefix
    expect(stripLocale('/english/').locale).toBe('ar');
  });
});

describe('metadata', () => {
  it('sets canonical, hreflang alternates and Open Graph per locale', () => {
    const m = buildMetadata({ locale: 'en', path: '/about/', title: 'About Us', description: 'x'.repeat(300) });
    expect(m.alternates?.canonical).toBe('https://lawservice.ae/en/about/');
    expect(m.alternates?.languages).toEqual({
      ar: 'https://lawservice.ae/about/',
      en: 'https://lawservice.ae/en/about/',
      'x-default': 'https://lawservice.ae/about/',
    });
    expect((m.description ?? '').length).toBeLessThanOrEqual(160);
    expect(m.title).toEqual({ absolute: 'About Us | Jasem Alhammadi Advocates' });
    expect(m.robots).toEqual({ index: true, follow: true });
  });
});

describe('JSON-LD serialisation', () => {
  it('cannot break out of the script element', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>&' });
    expect(out).not.toContain('<');
    expect(out).not.toContain('>');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>&');
  });
});
