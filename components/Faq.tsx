import { ChevronDownIcon } from './icons';
import { InlineText } from './Prose';

interface Props {
  title: string;
  items: { q: string; a: string }[];
  /** Heading level for the section title. */
  as?: 'h2' | 'h3';
  name?: string;
}

/**
 * Accessible FAQ built on native <details>/<summary>: keyboard and screen-reader
 * support without JavaScript. `name` makes the group exclusive (one open at a time)
 * in supporting browsers, matching the legacy accordion behaviour.
 */
export function Faq({ title, items, as: Heading = 'h2', name = 'faq' }: Props) {
  return (
    <section className="not-prose mt-10" aria-label={title}>
      <Heading className="font-display text-navy-900 mb-4 text-2xl font-bold">{title}</Heading>
      <div className="divide-navy-900/10 border-navy-900/10 divide-y rounded-2xl border bg-white shadow-[var(--shadow-card)]">
        {items.map((item, i) => (
          <details key={i} name={name} className="group px-5 py-1 [&[open]_.chev]:rotate-180">
            <summary className="text-navy-900 flex cursor-pointer items-start justify-between gap-4 py-4 text-start text-lg font-bold">
              <span>{item.q}</span>
              <ChevronDownIcon className="chev text-gold-600 mt-1.5 shrink-0 text-xl transition-transform" />
            </summary>
            <div className="text-ink/85 pb-5 leading-8">
              <InlineText text={item.a} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
