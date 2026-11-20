import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';
import type { Locale } from '@/lib/i18n';
import type { Crumb } from '@/lib/schema';

interface Props {
  locale: Locale;
  title: string;
  crumbs: Crumb[];
  breadcrumbLabel: string;
  eyebrow?: string;
  lead?: string;
  children?: ReactNode;
}

/** Inner-page header band: breadcrumb, single H1, optional lead text. */
export function PageHero({ locale, title, crumbs, breadcrumbLabel, eyebrow, lead, children }: Props) {
  return (
    <section className="bg-navy-900 relative overflow-hidden text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_20%_20%,#c9a24e_0,transparent_40%),radial-gradient(circle_at_85%_70%,#c9a24e_0,transparent_35%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-12 md:pt-10 md:pb-16 lg:px-6">
        <Breadcrumbs locale={locale} crumbs={crumbs} label={breadcrumbLabel} />
        {eyebrow ? <p className="text-gold-400 mt-6 text-sm font-bold">{eyebrow}</p> : null}
        <h1 className={`anim-slide font-display max-w-4xl text-3xl leading-tight font-bold md:text-5xl md:leading-tight ${eyebrow ? 'mt-2' : 'mt-6'}`}>
          {title}
        </h1>
        <div aria-hidden="true" className="anim-line from-gold-500 to-gold-300 mt-5 h-1 w-20 rounded-full bg-gradient-to-r" />
        {lead ? <p className="anim-in mt-5 max-w-3xl text-lg leading-8 text-white/80">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}
