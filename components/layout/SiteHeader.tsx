import Link from 'next/link';
import { PhoneIcon } from '@/components/icons';
import { getImage } from '@/lib/images';
import { getDictionary, type Locale } from '@/lib/i18n';
import { buildNavigation } from '@/lib/navigation';
import { localePath } from '@/lib/routes';
import { business } from '@/lib/site';
import { whatsappUrl } from '@/lib/contact-form';
import { DesktopNav } from './DesktopNav';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNav } from './MobileNav';

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const nav = buildNavigation(locale);
  const logo = getImage(locale === 'ar' ? 'brand/logo-ar' : 'brand/logo-en');
  const target = locale === 'ar' ? 'en' : 'ar';
  const switcher = <LanguageSwitcher label={t.language.switchTo} ariaLabel={t.language.switchLabel} targetLang={target} />;

  return (
    <header className="header-scroll bg-navy-900/97 sticky top-0 z-50 border-b border-white/5 shadow-[0_4px_20px_rgb(0_0_0/0.25)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 md:h-20 lg:px-6">
        <Link href={localePath(locale, '/')} className="flex min-w-0 shrink-0 items-center gap-2.5" aria-label={business.name[locale]}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-optimised static asset */}
          <img
            src={`/images/brand/logo-${locale}-200.webp`}
            srcSet={`/images/brand/logo-${locale}-200.webp 1x, /images/brand/logo-${locale}-400.webp 2x`}
            width={Math.round((logo.width / logo.height) * 64)}
            height={64}
            alt=""
            className="h-12 w-auto md:h-16"
          />
          <span aria-hidden="true" className="text-gold-300 font-display max-w-[10rem] text-[0.95rem] leading-tight font-bold lg:hidden">
            {business.shortName[locale]}
          </span>
        </Link>

        <DesktopNav items={nav} label={t.nav.mainNav} allServicesLabel={t.cta.viewAllServices} />

        <div className="flex items-center gap-2">
          <div className="hidden lg:block">{switcher}</div>
          <div className="lg:hidden">
            <LanguageSwitcher label={t.language.short} ariaLabel={t.language.switchLabel} targetLang={target} className="px-2.5" />
          </div>
          <a
            href={`tel:${business.phone}`}
            data-track-location="header"
            className="btn btn-gold hidden min-h-10 px-4 py-2 text-sm xl:inline-flex"
          >
            <PhoneIcon />
            <span dir="ltr">{business.phoneDisplay}</span>
          </a>
          <MobileNav
            items={nav}
            phone={business.phone}
            whatsappHref={whatsappUrl()}
            languageSwitch={switcher}
            labels={{
              open: t.nav.openMenu,
              close: t.nav.closeMenu,
              menu: t.nav.menu,
              nav: t.nav.mainNav,
              allServices: t.nav.allServices,
              call: t.cta.call,
              whatsapp: t.cta.whatsapp,
            }}
          />
        </div>
      </div>
    </header>
  );
}
