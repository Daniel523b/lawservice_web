'use client';

import { useEffect, useState } from 'react';
import { CloseIcon } from '@/components/icons';

const KEY = 'jh-nudge-dismissed';

/**
 * A small speech bubble next to the floating WhatsApp button (desktop only).
 * Appears once per browser session after a short delay; never blocks content.
 */
export function ChatNudge({ text, closeLabel, href }: { text: string; closeLabel: string; href: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(KEY) === '1';
    } catch {
      /* storage blocked */
    }
    if (dismissed || !window.matchMedia('(min-width: 768px)').matches) return;
    const id = window.setTimeout(() => setShow(true), 9000);
    return () => window.clearTimeout(id);
  }, []);

  const close = () => {
    setShow(false);
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
  };

  if (!show) return null;
  return (
    <div className="anim-in fixed bottom-24 z-40 hidden max-w-64 md:block ltr:right-6 rtl:left-6" role="status">
      <div className="border-navy-900/10 relative rounded-2xl border bg-white p-4 pe-9 text-sm leading-6 font-bold text-navy-900 shadow-[var(--shadow-lift)]">
        <a href={href} target="_blank" rel="noopener noreferrer" data-track-location="chat_nudge" className="hover:text-gold-700">
          {text}
        </a>
        <button
          type="button"
          onClick={close}
          aria-label={closeLabel}
          className="text-muted hover:text-navy-900 absolute top-2 grid h-7 w-7 place-items-center rounded-full ltr:right-2 rtl:left-2"
        >
          <CloseIcon />
        </button>
        <span aria-hidden="true" className="absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-e border-navy-900/10 bg-white ltr:right-6 rtl:left-6" />
      </div>
    </div>
  );
}
