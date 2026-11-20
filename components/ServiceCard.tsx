import Link from 'next/link';
import { ArrowIcon } from './icons';
import { ResponsiveImage } from './ResponsiveImage';

interface Props {
  href: string;
  title: string;
  imageKey: string;
  cta: string;
  description?: string;
  headingLevel?: 'h2' | 'h3';
  /** Above-the-fold cards load eagerly. */
  priority?: boolean;
}

/** Whole card is one link (single tab stop); the visible CTA is decorative text. */
export function ServiceCard({ href, title, imageKey, cta, description, headingLevel: H = 'h3', priority = false }: Props) {
  return (
    <Link
      href={href}
      className="card-gold group border-navy-900/10 hover:border-gold-500/60 flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-[var(--shadow-card)] transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
    >
      <div className="bg-navy-100 aspect-[4/3] overflow-hidden">
        <ResponsiveImage
          imageKey={imageKey}
          alt=""
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, (min-width: 520px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          priority={priority}
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-navy-900 text-lg leading-snug font-bold">{title}</H>
        {description ? <p className="text-muted mt-2 line-clamp-3 text-[0.95rem] leading-7">{description}</p> : null}
        <span className="text-gold-700 group-hover:text-navy-900 mt-auto inline-flex items-center gap-2 pt-4 text-sm font-bold">
          {cta}
          <ArrowIcon className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
