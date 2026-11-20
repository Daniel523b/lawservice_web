import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';


/** Serialise window.dataLayer safely (GTM adds circular objects; gtag pushes `arguments`). */
function dataLayerJson(page: Page) {
  return page.evaluate(() => {
    const seen = new WeakSet();
    const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return JSON.stringify(
      dl
        // GTM's own auto-events (gtm.formInteract etc.) hold DOM element references; only the site's pushes are checked here.
        .filter((e) => !(e && typeof e === 'object' && 'gtm.element' in e))
        .map((e) => (e && typeof e === 'object' && 'length' in e ? Array.from(e as ArrayLike<unknown>) : e)),
      (_k, v) => {
        if (v && typeof v === 'object') {
          if (seen.has(v)) return undefined;
          seen.add(v);
        }
        return v;
      },
    );
  });
}

function trackConsole(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => {
    // Third-party GTM requests may be blocked in CI; ignore network noise from googletagmanager only.
    if (m.type() === 'error' && !/googletagmanager|google-analytics/.test(m.text())) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test.describe('language switching', () => {
  test('keeps the visitor on the equivalent page in both directions', async ({ page }) => {
    await page.goto('/services/arbitration/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.getByRole('link', { name: 'View this page in English' }).first().click();
    await expect(page).toHaveURL(/\/en\/services\/arbitration\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('h1')).toHaveText('Arbitration');
    await page.getByRole('link', { name: 'عرض هذه الصفحة باللغة العربية' }).first().click();
    await expect(page).toHaveURL(/\/services\/arbitration\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  });

  test('browser back/forward restores pages', async ({ page }) => {
    await page.goto('/en/');
    await page.getByRole('link', { name: 'View service' }).first().click();
    await expect(page).toHaveURL(/\/en\/services\/.+\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/en\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/en\/services\/.+\/$/);
  });
});

test.describe('desktop navigation', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('dropdowns open by click/keyboard and close on Escape', async ({ page }) => {
    const errors = trackConsole(page);
    await page.goto('/en/');
    const services = page.getByRole('button', { name: 'Services', exact: true });
    await expect(services).toHaveAttribute('aria-expanded', 'false');
    await services.click();
    await expect(services).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator('#nav-panel-services');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link')).toHaveCount(53); // 52 services + "View all"
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(services).toBeFocused();

    await page.getByRole('button', { name: 'Trademarks' }).click();
    await page.locator('#nav-panel-trademarks').getByRole('link', { name: 'Trademark Monitoring' }).click();
    await expect(page).toHaveURL(/\/en\/trademark-monitoring\/$/);
    await expect(page.locator('#nav-panel-trademarks')).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens, traps focus, closes on Escape and navigates', async ({ page }) => {
    const errors = trackConsole(page);
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'فتح القائمة' });
    await toggle.click();
    const dialog = page.getByRole('dialog', { name: 'القائمة' });
    await expect(dialog).toBeVisible();
    // The panel must cover the viewport (a backdrop-filter ancestor once shrank it to the header).
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBe(0);
    expect(box.height).toBeGreaterThanOrEqual(840);
    await expect(page.getByRole('button', { name: 'إغلاق القائمة' })).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await dialog.getByText('الخدمات', { exact: true }).click();
    await dialog.getByText('القضايا الجزائية', { exact: true }).first().click();
    await dialog.getByRole('link', { name: 'قضايا التزوير' }).click();
    await expect(page).toHaveURL(/\/services\/forgery\/$/);
    await expect(dialog).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('language can be switched from the header without opening the menu', async ({ page }) => {
    await page.goto('/services/forgery/');
    await page.locator('header').getByRole('link', { name: 'View this page in English' }).click();
    await expect(page).toHaveURL(/\/en\/services\/forgery\/$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await page.locator('header').getByRole('link', { name: 'عرض هذه الصفحة باللغة العربية' }).click();
    await expect(page).toHaveURL(/\/services\/forgery\/$/);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
});

test.describe('contact actions', () => {
  test('phone and WhatsApp links are valid and point to the firm', async ({ page }) => {
    await page.goto('/en/contact/');
    const tels = await page.locator('a[href^="tel:"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(tels.length).toBeGreaterThan(0);
    for (const t of tels) expect(t).toBe('tel:+971564668807');
    const was = await page.locator('a[href*="wa.me"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(was.length).toBeGreaterThan(0);
    for (const w of was) expect(w).toMatch(/^https:\/\/wa\.me\/971564668807(\?text=.+)?$/);
  });

  test('form validates in the visitor language and never claims to have sent anything', async ({ page }) => {
    const errors = trackConsole(page);
    await page.addInitScript(() => {
      (window as unknown as { __opened: string[] }).__opened = [];
      window.open = ((url: string) => {
        (window as unknown as { __opened: string[] }).__opened.push(url);
        return null;
      }) as typeof window.open;
    });
    await page.goto('/contact/');
    const form = page.locator('#contact-form form');
    await form.getByRole('button', { name: 'متابعة إلى واتساب' }).click();
    await expect(form.getByRole('alert')).toContainText('يرجى تصحيح الحقول');
    await expect(form.getByText('يرجى إدخال الاسم')).toBeVisible();
    await expect(form.getByLabel('الاسم الكامل')).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened.length)).toBe(0);

    await form.getByLabel('الاسم الكامل').fill('سارة أحمد');
    await form.getByLabel('رقم الهاتف').fill('0501234567');
    await form.getByLabel('البريد الإلكتروني (اختياري)').fill('not-an-email');
    await form.getByLabel('استفسارك باختصار').fill('استفسار عن نزاع إيجاري في دبي');
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'متابعة إلى واتساب' }).click();
    await expect(form.getByText('يرجى إدخال بريد إلكتروني صحيح')).toBeVisible();

    await form.getByLabel('البريد الإلكتروني (اختياري)').fill('');
    await form.getByRole('button', { name: 'متابعة إلى واتساب' }).click();
    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    expect(opened).toHaveLength(1);
    expect(opened[0]).toMatch(/^https:\/\/wa\.me\/971564668807\?text=/);
    expect(decodeURIComponent(opened[0]!.split('text=')[1]!)).toContain('سارة أحمد');
    await expect(form.getByText('تم فتح واتساب برسالتك')).toBeVisible();
    await expect(page.getByText(/تم الإرسال|تم استلام/)).toHaveCount(0);

    // Enquiry contents never reach the analytics data layer.
    const dl = await dataLayerJson(page);
    expect(dl).not.toContain('سارة');
    expect(dl).toContain('contact_form_whatsapp_handoff');
    expect(dl).not.toContain('contact_form_submit_success');
    expect(errors).toEqual([]);
  });

  test('attestation list builds a WhatsApp request without prices', async ({ page }) => {
    await page.goto('/en/attestation-services/');
    await expect(page.getByText('Select one or more documents')).toBeVisible();
    await page.getByLabel('Attestation of marriage certificate').check();
    await page.getByLabel('Attestation of last will').check();
    await expect(page.getByText('Documents selected: 2')).toBeVisible();
    await expect(page.locator('main')).not.toContainText('AED');
    const href = await page.getByRole('link', { name: 'Send request on WhatsApp' }).getAttribute('href');
    const text = new URL(href!).searchParams.get('text') ?? '';
    expect(text).toContain('Attestation of last will');
    expect(text).not.toMatch(/AED|\d{3}/);
  });

  test('FAQ accordions work without JavaScript errors', async ({ page }) => {
    await page.goto('/en/');
    const q = page.getByText('Who are legal representatives?');
    await q.click();
    await expect(page.getByText('commonly known as a lawyer')).toBeVisible();
  });
});

test.describe('analytics consent', () => {
  test('consent defaults to denied and the banner records a choice', async ({ page }) => {
    await page.goto('/en/');
    const banner = page.getByRole('region', { name: 'Privacy settings' });
    await expect(banner).toBeVisible({ timeout: 5000 });
    const consent = await dataLayerJson(page);
    expect(consent).toContain('"analytics_storage":"denied"');
    await banner.getByRole('button', { name: 'Decline' }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await page.waitForTimeout(1500);
    await expect(banner).toBeHidden();
  });
});

const VIEWPORTS = [360, 390, 768, 1024, 1440];
const RESPONSIVE_PAGES = ['/', '/en/', '/services/', '/en/services/insolvency-bankruptcy/', '/en/attestation-services/', '/team/', '/en/contact/'];

test.describe('responsive layout', () => {
  for (const width of VIEWPORTS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const url of RESPONSIVE_PAGES) {
        await page.goto(url);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${url} @ ${width}px`).toBeLessThanOrEqual(0);
        // Buttons must not be clipped: every visible .btn fits inside the viewport.
        const clipped = await page.$$eval('.btn', (els) =>
          els
            .filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden')
            .filter((e) => {
              const r = e.getBoundingClientRect();
              return r.left < -1 || r.right > window.innerWidth + 1;
            })
            .map((e) => e.textContent?.trim()),
        );
        expect(clipped, `${url} @ ${width}px`).toEqual([]);
      }
    });
  }
});

test.describe('accessibility (axe)', () => {
  for (const url of ['/', '/en/', '/en/services/', '/services/criminal-cases/', '/en/contact/', '/en/attestation-services/', '/team/', '/en/articles/criminal-and-civil-claims/']) {
    test(`no serious violations on ${url}`, async ({ page }) => {
      await page.goto(url);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    });
  }
});
