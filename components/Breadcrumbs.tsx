import Link from 'next/link';
import { JsonLd } from './JsonLd';
import type { Locale } from '@/lib/i18n';
import { localePath } from '@/lib/routes';
import { breadcrumbSchema, type Crumb } from '@/lib/schema';

/** Visible breadcrumb trail + matching BreadcrumbList structured data. */
export function Breadcrumbs({ locale, crumbs, label }: { locale: Locale; crumbs: Crumb[]; label: string }) {
  return (
    <>
      <nav aria-label={label} className="text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/70">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={c.path} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-gold-300 line-clamp-1">
                    {c.name}
                  </span>
                ) : (
                  <>
                    <Link href={localePath(locale, c.path)} className="hover:text-gold-300 underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                    <span aria-hidden="true" className="text-gold-500/70">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(locale, crumbs)} />
    </>
  );
}
