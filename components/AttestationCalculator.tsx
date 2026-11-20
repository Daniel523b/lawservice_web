'use client';

import { useState } from 'react';
import { WhatsAppIcon } from './icons';
import { whatsappUrl } from '@/lib/contact-form';
import type { Dictionary } from '@/lib/i18n';

export interface AttestationItem {
  id: number;
  name: string;
  type: string;
}

interface Props {
  items: AttestationItem[];
  t: Dictionary['attestation'];
}

/**
 * Document list with selectable rows that builds a WhatsApp request. No prices
 * are shown (client decision, 2026-11-20). Rendered as a real table on the
 * server (works without JS); selection is progressive enhancement.
 */
export function AttestationCalculator({ items, t }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const chosen = items.filter((i) => selected.has(i.id));
  const message = chosen.length > 0 ? [t.waIntro, '', ...chosen.map((i) => `- ${i.name} | ${i.type}`)].join('\n') : '';

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section className="mt-10" aria-labelledby="attestation-title">
      <h2 id="attestation-title" className="font-display text-navy-900 text-2xl font-bold">
        {t.caption}
      </h2>
      <p className="text-muted mt-2 text-sm">{t.note}</p>
      <div className="border-navy-900/10 mt-4 overflow-x-auto rounded-2xl border bg-white shadow-[var(--shadow-card)]">
        <table className="w-full min-w-[480px] border-collapse text-start text-[0.95rem]">
          <caption className="sr-only">{t.caption}</caption>
          <thead className="bg-navy-900 text-white">
            <tr>
              <th scope="col" className="w-20 px-4 py-3 text-start font-bold">
                {t.select}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                {t.document}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                {t.type}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const checked = selected.has(item.id);
              return (
                <tr key={item.id} className={`border-navy-900/10 border-t ${checked ? 'bg-gold-300/25' : 'even:bg-ivory'}`}>
                  <td className="px-4 py-2.5">
                    <input
                      id={`att-${item.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(item.id)}
                      className="accent-navy-900 h-5 w-5"
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <label htmlFor={`att-${item.id}`} className="cursor-pointer">
                      {item.name}
                    </label>
                  </td>
                  <td className="text-muted px-4 py-2.5">{item.type}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        className="bg-navy-900 sticky bottom-20 mt-4 flex flex-col gap-3 rounded-2xl p-4 text-white shadow-xl sm:flex-row sm:items-center sm:justify-between md:bottom-4"
        aria-live="polite"
      >
        {chosen.length ? (
          <>
            <p className="text-lg">
              {t.selected}: <strong className="text-gold-300 tabular-nums">{chosen.length}</strong>
            </p>
            <a
              href={whatsappUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              data-track="attestation_quote_click"
              data-track-location="attestation_calculator"
              className="btn btn-whatsapp"
            >
              <WhatsAppIcon /> {t.request}
            </a>
          </>
        ) : (
          <p>{t.none}</p>
        )}
      </div>
    </section>
  );
}
