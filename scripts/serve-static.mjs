#!/usr/bin/env node
/**
 * Serves the static export (`out/`) with the same behaviour as the generated
 * .htaccess (same redirect list, same security headers, trailing-slash
 * handling, real 404 status).
 *
 * Two modes:
 * - preview (default): local http:// preview used by the E2E tests and Lighthouse.
 * - --production: for Hostinger's Node.js hosting (behind its HTTPS proxy). Keeps
 *   HSTS and upgrade-insecure-requests, redirects http → https and www → apex in
 *   one hop, and keeps files in memory.
 *
 * Usage: node scripts/serve-static.mjs [--port 4173] [--production]
 * The port defaults to $PORT (set by the host), then 4173.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { cacheControlFor, legacyRedirects, SECURITY_HEADERS, SITE_URL } from './site-config.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', 'out');
const portArg = process.argv.indexOf('--port');
const PORT = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 4173);
const PRODUCTION = process.argv.includes('--production');
const CANONICAL_HOST = new URL(SITE_URL).host;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const redirects = new Map(legacyRedirects().map((r) => [r.from, r.to]));

/** In production, file contents and their gzip versions are cached in memory (the site is small and immutable per deploy). */
const fileCache = new Map();
const gzipCache = new Map();

function readFile(file) {
  if (!PRODUCTION) return fs.readFileSync(file);
  let buf = fileCache.get(file);
  if (!buf) fileCache.set(file, (buf = fs.readFileSync(file)));
  return buf;
}

function gzipped(body, key) {
  if (!key) return zlib.gzipSync(body);
  let z = gzipCache.get(key);
  if (!z) gzipCache.set(key, (z = zlib.gzipSync(body)));
  return z;
}

function send(res, status, headers, body, req, cacheKey) {
  const h = { ...SECURITY_HEADERS, ...headers };
  if (!PRODUCTION) {
    // The local preview runs on http://; HSTS and upgrade-insecure-requests would break it.
    delete h['Strict-Transport-Security'];
    h['Content-Security-Policy'] = h['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
  }
  const compressible = body && /text|javascript|json|xml|svg/.test(h['Content-Type'] || '');
  if (compressible) h['Vary'] = 'Accept-Encoding';
  if (compressible && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    body = gzipped(body, PRODUCTION ? cacheKey : undefined);
    h['Content-Encoding'] = 'gzip';
  }
  res.writeHead(status, h);
  res.end(req.method === 'HEAD' ? undefined : body);
}

function redirect(res, req, location) {
  send(res, 301, { Location: location, 'Content-Type': 'text/plain; charset=utf-8' }, Buffer.from(`Moved to ${location}`), req);
}

const server = http.createServer((req, res) => {
  let pathname;
  let search;
  try {
    const url = new URL(req.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
    search = url.search;
  } catch {
    return send(res, 400, { 'Content-Type': 'text/plain' }, Buffer.from('Bad request'), req);
  }

  // Production only: http → https and www → apex in one hop (the host's proxy sets X-Forwarded-*).
  if (PRODUCTION) {
    const first = (v) => String(v || '').split(',')[0].trim().toLowerCase();
    const host = first(req.headers['x-forwarded-host'] || req.headers.host);
    const proto = first(req.headers['x-forwarded-proto']) || 'https';
    const wrongHost = host === 'www.' + CANONICAL_HOST;
    if (proto === 'http' || wrongHost) {
      const target = 'https://' + (wrongHost || !host ? CANONICAL_HOST : host);
      return redirect(res, req, target + (redirects.get(pathname) ?? pathname) + search);
    }
  }

  if (/(^|\/)\.(?!well-known\/)/.test(pathname)) return send(res, 403, { 'Content-Type': 'text/plain' }, Buffer.from('Forbidden'), req);

  // 1) legacy redirects (exact match)
  const legacy = redirects.get(pathname);
  if (legacy) return redirect(res, req, legacy + search);

  // 2) explicit index.html → directory
  if (pathname.endsWith('/index.html')) return redirect(res, req, pathname.slice(0, -'index.html'.length) + search);

  // internal not-found routes
  if (/^\/(404|_not-found)(\/|$)/.test(pathname)) return notFound(res, req);

  const filePath = path.normalize(path.join(ROOT, pathname));
  if (!filePath.startsWith(ROOT)) return send(res, 403, { 'Content-Type': 'text/plain' }, Buffer.from('Forbidden'), req);

  let stat = null;
  try {
    stat = fs.statSync(filePath);
  } catch {
    /* not found */
  }
  if (stat?.isDirectory()) {
    // 3) trailing slash
    if (!pathname.endsWith('/')) return redirect(res, req, pathname + '/' + search);
    const index = path.join(filePath, 'index.html');
    if (!fs.existsSync(index)) return notFound(res, req);
    return serveFile(res, req, index, pathname);
  }
  if (stat?.isFile()) return serveFile(res, req, filePath, pathname);
  return notFound(res, req);
});

function serveFile(res, req, file, urlPath) {
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  let body;
  try {
    body = readFile(file);
  } catch {
    return notFound(res, req);
  }
  send(res, 200, { 'Content-Type': type, 'Cache-Control': cacheControlFor(urlPath) }, body, req, file);
}

function notFound(res, req) {
  const file = path.join(ROOT, '404.html');
  const body = fs.existsSync(file) ? readFile(file) : Buffer.from('Not found');
  send(res, 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, body, req, file);
}

if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
  console.error('out/ is empty. Run `npm run build` first.');
  process.exit(1);
}
server.on('clientError', (_err, socket) => socket.destroy());
server.listen(PORT, () => console.log(`${PRODUCTION ? 'Production server' : 'Static preview'} listening on port ${PORT}`));
