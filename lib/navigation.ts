import { categoryOrder, servicesByCategory } from './content';
import { getDictionary, type Locale } from './i18n';
import { localePath, paths } from './routes';

import type { NavItem } from './nav-types';

export type { NavGroup, NavItem, NavLink } from './nav-types';
export { isGroup } from './nav-types';

/** Plain, serialisable navigation tree shared by the desktop and mobile menus. */
export function buildNavigation(locale: Locale): NavItem[] {
  const t = getDictionary(locale);
  const l = (p: string) => localePath(locale, p);
  const grouped = servicesByCategory();
  return [
    { label: t.nav.home, href: l(paths.home) },
    {
      id: 'about',
      label: t.nav.about,
      links: [
        { label: t.nav.about, href: l(paths.about) },
        { label: t.nav.team, href: l(paths.team) },
        { label: t.nav.globalPartners, href: l(paths.page('global-partners')) },
        { label: t.nav.internalTraining, href: l(paths.page('internal-training')) },
      ],
    },
    {
      id: 'services',
      label: t.nav.services,
      href: l(paths.services),
      columns: categoryOrder.map((c) => ({
        title: t.categories[c],
        links: grouped
          .find((g) => g.category === c)!
          .items.map((s) => ({ label: s.title[locale], href: l(paths.service(s.slug)) })),
      })),
    },
    {
      id: 'notary',
      label: t.nav.attestation,
      links: [
        { label: t.nav.attestation, href: l(paths.page('attestation-services')) },
        { label: t.nav.notarization, href: l(paths.service('notarization-legal-notices')) },
        { label: t.nav.legalDrafting, href: l(paths.page('legal-drafting')) },
      ],
    },
    {
      id: 'trademarks',
      label: t.nav.trademarks,
      links: [
        { label: t.nav.trademark, href: l(paths.page('trademark')) },
        { label: t.nav.trademarkMonitoring, href: l(paths.page('trademark-monitoring')) },
      ],
    },
    {
      id: 'media',
      label: t.nav.mediaCenter,
      links: [
        { label: t.nav.articles, href: l(paths.articles) },
        { label: t.nav.news, href: l(paths.mediaCenter) },
      ],
    },
    { label: t.nav.contact, href: l(paths.contact) },
  ];
}
