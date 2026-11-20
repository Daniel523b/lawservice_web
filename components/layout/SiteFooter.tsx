import Link from 'next/link';
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, socialIcons } from '@/components/icons';
import { getService } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';
import { localePath, paths } from '@/lib/routes';
import { business } from '@/lib/site';
import { PrivacySettingsButton } from './PrivacySettingsButton';

const FOOTER_SERVICES = ['corporate-business-law', 'criminal-cases', 'real-estate-law', 'family-personal-status', 'labour-employment-law', 'arbitration'];

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const l = (p: string) => localePath(locale, p);
  const year = new Date().getFullYear();
  const links = [
    { label: t.nav.about, href: l(paths.about) },
    { label: t.nav.team, href: l(paths.team) },
    { label: t.nav.services, href: l(paths.services) },
    { label: t.nav.articles, href: l(paths.articles) },
    { label: t.nav.mediaCenter, href: l(paths.mediaCenter) },
    { label: t.nav.terms, href: l(paths.page('terms')) },
    { label: t.nav.privacy, href: l(paths.page('privacy')) },
    { label: t.nav.contact, href: l(paths.contact) },
  ];

  return (
    <footer className="bg-navy-950 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <p className="text-gold-300 font-display text-xl font-bold">{business.name[locale]}</p>
          <p className="mt-4 leading-8">
            {locale === 'ar'
              ? 'نحن في جاسم الحمادي نفخر بثقة عملائنا، ونلتزم بتقديم الدعم القانوني اللازم لهم مهما كانت طبيعة أو تعقيد القضية.'
              : 'We take pride in our clients’ trust and are committed to providing the legal support they need, whatever the nature or complexity of the case.'}
          </p>
          <p className="text-gold-400 mt-3 font-bold">{business.slogan[locale]}</p>
        </div>

        <div>
          <h2 className="text-gold-300 mb-4 text-lg font-bold">{t.footer.selected}</h2>
          <ul className="space-y-2">
            {FOOTER_SERVICES.map((slug) => {
              const s = getService(slug)!;
              return (
                <li key={slug}>
                  <Link href={l(paths.service(slug))} className="hover:text-gold-300">
                    {s.title[locale]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h2 className="text-gold-300 mb-4 text-lg font-bold">{t.footer.links}</h2>
          <ul className="space-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-gold-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-gold-300 mb-4 text-lg font-bold">{t.footer.contact}</h2>
          <ul className="space-y-3">
            <li>
              <a href={`tel:${business.phone}`} data-track-location="footer" className="hover:text-gold-300 inline-flex items-center gap-2">
                <PhoneIcon className="text-gold-400" />
                <span dir="ltr">{business.phoneDisplay}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${business.email}`} data-track-location="footer" className="hover:text-gold-300 inline-flex items-center gap-2">
                <MailIcon className="text-gold-400" />
                {business.email}
              </a>
            </li>
            <li className="flex gap-2">
              <ClockIcon className="text-gold-400 mt-1.5 shrink-0" />
              <span>
                <span className="block">{business.hours.label[locale]}</span>
                <span className="block text-sm leading-6">{business.hours.closed[locale]}</span>
              </span>
            </li>
            {business.offices.map((o) => (
              <li key={o.id} className="flex gap-2">
                <MapPinIcon className="text-gold-400 mt-1.5 shrink-0" />
                <span>
                  <span className="block font-bold text-white">{o.label[locale]}</span>
                  {o.lines[locale].map((line) => (
                    <span key={line} className="block text-sm leading-6" dir="auto">
                      {line}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.contact.follow}>
            {business.social.map((s) => {
              const Icon = socialIcons[s.id];
              return (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="hover:bg-gold-500 hover:text-navy-950 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-lg"
                  >
                    <Icon />
                  </a>
                </li>
              );
            })}
            <li>
              <a
                href={business.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.openMap}
                className="hover:bg-gold-500 hover:text-navy-950 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-lg"
              >
                <MapPinIcon />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center text-sm leading-7 text-white/60 lg:px-6">
          <p>
            © {year} {business.name[locale]} — {t.footer.rights}.
          </p>
          <p className="mt-1">{t.footer.disclaimer}</p>
          <p className="mt-2">
            <PrivacySettingsButton label={t.consent.label} />
          </p>
        </div>
      </div>
    </footer>
  );
}
