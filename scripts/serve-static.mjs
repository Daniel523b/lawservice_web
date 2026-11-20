#!/usr/bin/env node
/**
 * Local production preview of the static export (`out/`).
 *
 * Mirrors the behaviour of the generated .htaccess (same redirect list, same
 * security headers, trailing-slash handling, real 404 status) so the E2E tests
 * exercise what will run on Hostinger. It is a test/preview tool, not a
 * production server.
 *
 * Usage: node scripts/serve-static.mjs [--port 4173]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { cacheControlFor, legacyRedirects, SECURITY_HEADERS } from './site-config.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', 'out');
const portArg = process.argv.indexOf('--port');
const PORT = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 4173);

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
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const redirects = new Map(legacyRedirects().map((r) => [r.from, r.to]));

function send(res, status, headers, body, req) {
  const h = { ...SECURITY_HEADERS, ...headers };
  // The local preview runs on http://; HSTS and upgrade-insecure-requests would break it.
  delete h['Strict-Transport-Security'];
  h['Content-Security-Policy'] = h['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
  const compressible = body && /text|javascript|json|xml|svg/.test(h['Content-Type'] || '');
  if (compressible && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    body = zlib.gzipSync(body);
    h['Content-Encoding'] = 'gzip';
    h['Vary'] = 'Accept-Encoding';
  }
  res.writeHead(status, h);
  res.end(req.method === 'HEAD' ? undefined : body);
}

function redirect(res, req, location) {
  send(res, 301, { Location: location, 'Content-Type': 'text/plain; charset=utf-8' }, Buffer.from(`Moved to ${location}`), req);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return send(res, 400, { 'Content-Type': 'text/plain' }, Buffer.from('Bad request'), req);
  }
  const search = new URL(req.url, 'http://localhost').search;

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

  let stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
  if (stat?.isDirectory()) {
    // 4) trailing slash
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
  send(res, 200, { 'Content-Type': type, 'Cache-Control': cacheControlFor(urlPath) }, fs.readFileSync(file), req);
}

function notFound(res, req) {
  const file = path.join(ROOT, '404.html');
  const body = fs.existsSync(file) ? fs.readFileSync(file) : Buffer.from('Not found');
  send(res, 404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, body, req);
}

if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
  console.error('out/ is empty. Run `npm run build` first.');
  process.exit(1);
}
server.listen(PORT, () => console.log(`Static preview: http://localhost:${PORT}`));
