import { Cormorant_Garamond, Tajawal } from 'next/font/google';

/** Primary face (legacy brand font). Self-hosted by next/font — no third-party request at runtime. */
export const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700', '800'],
  // 'swap' so the brand font always appears (it is preloaded and ~10 KB per file).
  display: 'swap',
  variable: '--font-tajawal',
});

/** English display headings only — echoes the serif wordmark in the logo. */
export const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['700'],
  display: 'swap',
  variable: '--font-display-face',
});
