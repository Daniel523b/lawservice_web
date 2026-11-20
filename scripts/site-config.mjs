/**
 * Single source of truth for server behaviour that static export cannot
 * express in next.config: legacy redirects and HTTP security headers.
 *
 * Consumed by:
 *  - scripts/postbuild.mjs  → writes out/.htaccess (Apache / LiteSpeed on Hostinger)
 *  - scripts/serve-static.mjs → local production preview used by the E2E tests
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://lawservice.ae').replace(/\/+$/, '');
export const SITE_HOST = new URL(SITE_URL).host;

/** [{ from: "/about.html", to: "/about/" }, …] plus extension-less variants. */
export function legacyRedirects() {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'legacy-redirects.json'), 'utf8'));
  const out = [];
  for (const r of base) {
    out.push(r);
    const bare = r.from.replace(/\.html$/, '');
    // "/index" and "/en/index" variants; skip ones that equal the target (e.g. "/about" → "/about/" is handled by the slash rule).
    if (bare !== r.from && `${bare}/` !== r.to) out.push({ from: bare, to: r.to });
  }
  return out;
}

const CSP = [
  "default-src 'self'",
  // 'unsafe-inline' is required: static export cannot attach per-request nonces to
  // Next.js inline bootstrap scripts, and GTM custom-HTML tags are inline. See SECURITY_REPORT.md.
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://googleads.g.doubleclick.net https://www.googleadservices.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://www.google.ae https://googleads.g.doubleclick.net",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://pagead2.googlesyndication.com",
  'frame-src https://www.googletagmanager.com https://td.doubleclick.net',
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

export const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  // One year, no includeSubDomains/preload until every subdomain is confirmed HTTPS-only.
  'Strict-Transport-Security': 'max-age=31536000',
};

/** Cache policy by path. Hashed Next.js assets are immutable; everything else revalidates. */
export function cacheControlFor(urlPath) {
  if (urlPath.startsWith('/_next/static/')) return 'public, max-age=31536000, immutable';
  if (/^\/images\/|\.(png|jpg|webp|ico|webmanifest)$/.test(urlPath)) return 'public, max-age=2592000';
  return 'public, max-age=0, must-revalidate';
}
