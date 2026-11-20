'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon } from '@/components/icons';
import { isGroup, type NavItem } from '@/lib/nav-types';
import { normalizePath } from '@/lib/routes';

interface Props {
  items: NavItem[];
  label: string;
  allServicesLabel: string;
}

/**
 * Disclosure-pattern navigation (WAI-ARIA): each group is a <button> with
 * aria-expanded controlling a panel. Opens on click, hover (fine pointers) and
 * keyboard; closes on Escape, outside click, focus leaving, or navigation.
 */
export function DesktopNav({ items, label, allServicesLabel }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const pathname = normalizePath(usePathname() || '/');

  // Close whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const btn = navRef.current?.querySelector<HTMLButtonElement>(`[aria-controls="nav-panel-${open}"]`);
        setOpen(null);
        btn?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const hoverOpen = (id: string | null) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setOpen(id), id ? 60 : 180);
  };

  const isActive = (href: string) => (href === '/' || href === '/en/' ? pathname === href : pathname.startsWith(href));

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className="hidden lg:block"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
      }}
    >
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {items.map((item) => {
          if (!isGroup(item)) {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={`block rounded-lg px-2.5 py-2 text-[0.95rem] font-bold transition-colors xl:px-3 ${active ? 'text-gold-300' : 'text-white hover:text-gold-300'}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          }
          const expanded = open === item.id;
          const links = item.links ?? item.columns?.flatMap((c) => c.links) ?? [];
          const active = links.some((l) => isActive(l.href)) || (item.href ? isActive(item.href) : false);
          return (
            <li key={item.id} className={item.columns ? 'static' : 'relative'} onMouseEnter={() => hoverOpen(item.id)} onMouseLeave={() => hoverOpen(null)}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`nav-panel-${item.id}`}
                onClick={() => setOpen(expanded ? null : item.id)}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-[0.95rem] font-bold transition-colors xl:px-3 ${active || expanded ? 'text-gold-300' : 'text-white hover:text-gold-300'}`}
              >
                {item.label}
                <ChevronDownIcon className={`text-sm transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>
              {item.columns ? (
                <div
                  id={`nav-panel-${item.id}`}
                  hidden={!expanded}
                  className="border-gold-500/30 bg-navy-950/98 absolute inset-x-0 top-full border-t shadow-2xl"
                >
                  <div className="mx-auto max-h-[calc(100vh-6rem)] max-w-7xl overflow-y-auto px-6 py-8">
                    <div className="grid grid-cols-5 gap-6">
                      {item.columns.map((col) => (
                        <div key={col.title}>
                          <p className="text-gold-400 mb-3 border-b border-white/10 pb-2 text-sm font-bold">{col.title}</p>
                          <ul className="space-y-1">
                            {col.links.map((l) => (
                              <li key={l.href}>
                                <Link
                                  href={l.href}
                                  aria-current={pathname === l.href ? 'page' : undefined}
                                  className="hover:text-gold-300 block py-1 text-sm leading-6 text-white/85 aria-[current=page]:text-gold-300"
                                >
                                  {l.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    {item.href ? (
                      <div className="mt-6 border-t border-white/10 pt-5 text-center">
                        <Link href={item.href} className="btn btn-gold min-h-10 px-5 py-2 text-sm">
                          {allServicesLabel}
                        </Link>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div
                  id={`nav-panel-${item.id}`}
                  hidden={!expanded}
                  className="bg-navy-950 border-gold-500/30 absolute start-0 top-full min-w-60 rounded-b-xl border-t py-2 shadow-2xl"
                >
                  <ul>
                    {item.links!.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          aria-current={pathname === l.href ? 'page' : undefined}
                          className="hover:bg-navy-800 hover:text-gold-300 aria-[current=page]:text-gold-300 block px-5 py-2.5 text-[0.95rem] text-white/90"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
