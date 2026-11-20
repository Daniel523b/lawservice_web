'use client';

import { usePathname } from 'next/navigation';
import { GlobeIcon } from '@/components/icons';
import { switchLocalePath } from '@/lib/routes';

interface Props {
  label: string;
  ariaLabel: string;
  targetLang: 'ar' | 'en';
  className?: string;
}

/**
 * Links to the same page in the other language. A plain <a> is used on purpose:
 * the two languages use different root layouts (<html lang/dir>), which
 * requires a full document load.
 */
export function LanguageSwitcher({ label, ariaLabel, targetLang, className = '' }: Props) {
  const href = switchLocalePath(usePathname() || '/');
  return (
    <a
      href={href}
      hrefLang={targetLang}
      lang={targetLang}
      aria-label={ariaLabel}
      data-track="language_switch"
      data-track-language={targetLang}
      className={`hover:border-gold-400 hover:text-gold-300 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/40 px-3.5 py-1.5 text-sm font-bold text-white ${className}`}
    >
      <GlobeIcon className="text-base" />
      {label}
    </a>
  );
}
