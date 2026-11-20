'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDownIcon, CloseIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons';
import { isGroup, type NavItem } from '@/lib/nav-types';
import { normalizePath } from '@/lib/routes';

interface Props {
  items: NavItem[];
  labels: { open: string; close: string; menu: string; nav: string; allServices: string; call: string; whatsapp: string };
  phone: string;
  whatsappHref: string;
  languageSwitch: React.ReactNode;
}

/** Off-canvas mobile menu: modal dialog semantics, focus trap, Escape to close, scroll lock. */
export function MobileNav({ items, labels, phone, whatsappHref, languageSwitch }: Props) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = normalizePath(usePathname() || '/');

  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), summary');
      const visible = Array.from(focusables).filter((el) => el.offsetParent !== null);
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const toggle = toggleRef.current;
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={open ? 'mobile-menu' : undefined}
        aria-label={labels.open}
        className="hover:text-gold-300 grid h-11 w-11 place-items-center rounded-lg text-2xl text-white"
      >
        <MenuIcon />
      </button>

      {/* Rendered only while open: keeps ~130 hidden links out of every page load and hydration.
          Portalled to <body>: the sticky header uses backdrop-filter, which would otherwise make this
          fixed panel size itself to the 64px header instead of the viewport. */}
      {open ? createPortal(
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        className="bg-navy-950 fixed inset-0 z-[60] flex flex-col overflow-hidden text-white"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <span className="text-gold-300 text-lg font-bold">{labels.menu}</span>
          <button
            type="button"
            data-autofocus
            onClick={() => setOpen(false)}
            aria-label={labels.close}
            className="grid h-11 w-11 place-items-center rounded-lg text-2xl"
          >
            <CloseIcon />
          </button>
        </div>
        <nav aria-label={labels.nav} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
          <ul className="divide-y divide-white/10">
            {items.map((item) => {
              if (!isGroup(item)) {
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={pathname === item.href ? 'page' : undefined}
                      className="aria-[current=page]:text-gold-300 block py-3.5 text-lg font-bold"
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }
              return (
                <li key={item.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer items-center justify-between py-3.5 text-lg font-bold">
                      {item.label}
                      <ChevronDownIcon className="text-gold-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="pb-3">
                      {item.href ? (
                        <Link href={item.href} onClick={() => setOpen(false)} className="text-gold-300 block py-2 ps-3 font-bold">
                          {labels.allServices}
                        </Link>
                      ) : null}
                      {item.links ? (
                        <ul>
                          {item.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} onClick={() => setOpen(false)} className="block py-2.5 ps-3 text-white/85">
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {item.columns?.map((col) => (
                        <details key={col.title} className="group/col ps-3">
                          <summary className="text-gold-400 flex cursor-pointer items-center justify-between py-2.5 font-bold">
                            {col.title}
                            <ChevronDownIcon className="text-sm transition-transform group-open/col:rotate-180" />
                          </summary>
                          <ul className="border-gold-500/30 mb-2 border-s ps-3">
                            {col.links.map((l) => (
                              <li key={l.href}>
                                <Link href={l.href} onClick={() => setOpen(false)} className="block py-2 text-[0.95rem] text-white/85">
                                  {l.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ))}
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-white/10 p-4">
          <a href={`tel:${phone}`} data-track-location="mobile_menu" className="btn btn-gold">
            <PhoneIcon /> {labels.call}
          </a>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" data-track-location="mobile_menu" className="btn btn-whatsapp">
            <WhatsAppIcon /> {labels.whatsapp}
          </a>
          <div className="col-span-2 flex justify-center">{languageSwitch}</div>
        </div>
      </div>,
      document.body,
      ) : null}
    </div>
  );
}
