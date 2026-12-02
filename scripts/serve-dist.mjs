// Serves the production build (dist/portfolio/browser) on localhost the way the hosting does, so
// both locales can be tried together: / redirects to /es/ or /en/ by Accept-Language, /en and /es
// get their trailing slash, and inside a locale a missing page falls back to that locale's
// index.csr.html (client-side rendering). Every response carries the site's
// Content-Security-Policy (scripts/csp.mjs), so pages are checked under it. Only for local checks;
// it binds to 127.0.0.1.
// Usage: node scripts/serve-dist.mjs (after npm run build). PORT overrides the default 4200.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { CONTENT_SECURITY_POLICY } from './csp.mjs';

const root = resolve('dist/portfolio/browser');
const locales = ['en', 'es'];
const port = Number(process.env.PORT ?? 4200);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

const isFile = async (path) => (await stat(path).catch(() => null))?.isFile() ?? false;

const SECURITY_HEADERS = { 'Content-Security-Policy': CONTENT_SECURITY_POLICY };

function send(response, status, headers, body = '') {
  response.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  response.end(body);
}

function sendFile(response, path) {
  response.writeHead(200, {
    ...SECURITY_HEADERS,
    'Content-Type': types[extname(path)] ?? 'application/octet-stream',
  });
  createReadStream(path).pipe(response);
}

/** First language tag of Accept-Language is Spanish (es, es-*) → es; anything else → en. */
function preferredLocale(acceptLanguage = '') {
  return /^\s*es([-,;]|$)/i.test(acceptLanguage) ? 'es' : 'en';
}

const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);

  if (pathname === '/') {
    const target = `/${preferredLocale(request.headers['accept-language'])}/`;
    return send(response, 302, { Location: target, Vary: 'Accept-Language' });
  }

  const [, locale] = pathname.split('/');
  if (!locales.includes(locale)) return send(response, 404, {}, 'Not found');
  if (pathname === `/${locale}`) return send(response, 308, { Location: `/${locale}/` });

  // Resolve inside the build folder only; anything escaping it is refused.
  const path = normalize(join(root, pathname));
  if (!path.startsWith(root + sep)) return send(response, 404, {}, 'Not found');

  if (await isFile(path)) return sendFile(response, path);
  if (await isFile(join(path, 'index.html'))) return sendFile(response, join(path, 'index.html'));
  return sendFile(response, join(root, locale, 'index.csr.html'));
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root} at http://localhost:${port}/ (Ctrl+C stops it)`);
});
