import Link from 'next/link';
import type { ReactNode } from 'react';
import { type Block, type Inline, parseInline } from '@/lib/markdown';
import { Faq } from './Faq';

function renderInline(nodes: Inline[], keyPrefix = ''): ReactNode[] {
  return nodes.map((n, i) => {
    const key = `${keyPrefix}${i}`;
    if (n.type === 'text') return n.value;
    if (n.type === 'strong') return <strong key={key}>{renderInline(n.children, key + '-')}</strong>;
    const children = renderInline(n.children, key + '-');
    if (n.href.startsWith('/')) {
      return (
        <Link key={key} href={n.href}>
          {children}
        </Link>
      );
    }
    const external = n.href.startsWith('https://');
    return (
      <a key={key} href={n.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  });
}

export function InlineText({ text }: { text: string }) {
  return <>{renderInline(parseInline(text))}</>;
}

interface Props {
  blocks: Block[];
  faqTitle: string;
  className?: string;
}

/** Renders parsed Markdown blocks as semantic HTML (no raw HTML injection). */
export function Prose({ blocks, faqTitle, className = '' }: Props) {
  return (
    <div className={`prose-legal ${className}`}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} id={b.id}>
                <InlineText text={b.text} />
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} id={b.id}>
                <InlineText text={b.text} />
              </h3>
            );
          case 'p':
            return (
              <p key={i}>
                <InlineText text={b.text} />
              </p>
            );
          case 'ul':
          case 'ol': {
            const Tag = b.type;
            return (
              <Tag key={i}>
                {b.items.map((item, j) => (
                  <li key={j}>
                    <InlineText text={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case 'faq':
            return <Faq key={i} title={faqTitle} items={b.items} />;
        }
      })}
    </div>
  );
}
