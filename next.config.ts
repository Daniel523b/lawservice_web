import type { NextConfig } from 'next';

/**
 * Static export: every page is pre-rendered to HTML at build time and the
 * `out/` folder can be uploaded to any Apache/LiteSpeed host (Hostinger).
 *
 * Redirects and security headers are NOT configured here because static
 * export does not support them; they are generated into `out/.htaccess`
 * by `scripts/postbuild.mjs`.
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Images are pre-optimised by scripts/optimize-images.mjs.
    unoptimized: true,
  },
  experimental: {
    // Needed because the app has two root layouts (Arabic and English).
    globalNotFound: true,
  },
};

export default nextConfig;
