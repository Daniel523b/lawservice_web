import { serializeJsonLd } from '@/lib/schema';

/**
 * Renders schema.org structured data. Input is built only from static,
 * trusted content and is escaped by serializeJsonLd (no "</script>" breakout).
 */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger -- JSON-LD must be raw JSON; input is static and escaped.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
