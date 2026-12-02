// Fails the build if a published page would break under the site's Content-Security-Policy
// (scripts/csp.mjs): an executable inline <script>, an inline event handler (onclick=…), a
// javascript: URL, or a script, stylesheet, font or image loaded from another origin or from a
// data:/blob: URL, in HTML attributes or in CSS (<style>, style="…" and the built .css files).
// Links that navigate elsewhere (<a href="https://…">) are fine.
// A best-effort check on the HTML Angular serializes, not a full HTML parser. Runs after
// `npm run build` (postbuild).
// Usage: node scripts/check-csp.mjs [folder], default dist/portfolio/browser.

import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.argv[2] ?? 'dist/portfolio/browser';

/** Inline script types browsers execute; any other type (JSON, JSON-LD…) is data. */
const EXECUTABLE_SCRIPT_TYPES = new Set([
  '',
  'module',
  'importmap',
  'speculationrules',
  'text/javascript',
  'application/javascript',
  'text/ecmascript',
  'application/ecmascript',
]);

/** Tags whose `src`, `href`, `srcset` or `data` the browser loads as a restricted resource. */
const RESOURCE_TAGS = new Set(['script', 'link', 'img', 'source', 'iframe', 'embed', 'object']);

/** `link` relations that load a resource (others, such as canonical or alternate, do not). */
const LOADING_RELS = new Set([
  'stylesheet',
  'preload',
  'modulepreload',
  'prefetch',
  'icon',
  'apple-touch-icon',
  'mask-icon',
  'manifest',
]);

/** Attributes that a `javascript:` URL would turn into script execution. */
const URL_ATTRIBUTES = ['href', 'src', 'action', 'formaction', 'data'];

/** Another origin (`http(s)://…`, `//…`) or an inline resource (`data:`, `blob:`). */
const isBlockedUrl = (url) => /^\s*((https?:)?\/\/|data:|blob:)/i.test(url);
const isScriptUrl = (url) => /^\s*javascript:/i.test(url);

/** Tags with quote-aware attribute text, so a `>` inside a quoted value does not end the tag. */
const TAG = /<([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
const ATTRIBUTE = /([^\s=/>"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g;

function attributes(text) {
  const found = {};
  for (const [, name, double, single, bare] of text.matchAll(ATTRIBUTE)) {
    found[name.toLowerCase()] = double ?? single ?? bare ?? '';
  }
  return found;
}

/** Problems in CSS text: external or inline `url(…)` and `@import`. */
function cssProblems(css, where) {
  const found = [];
  for (const [, , url] of css.matchAll(/url\(\s*(["']?)([^"')]*)\1\s*\)/gi)) {
    if (isBlockedUrl(url)) found.push(`${where}: blocked url(${url.slice(0, 60)})`);
  }
  for (const [, url] of css.matchAll(/@import\s+(?:url\()?\s*["']?([^"');\s]+)/gi)) {
    if (isBlockedUrl(url)) found.push(`${where}: blocked @import ${url.slice(0, 60)}`);
  }
  return found;
}

/**
 * Removes HTML comments the way browsers read them: left to right, each comment ends at the first
 * `-->` after its `<!--`, and an unclosed comment runs to the end. Repeating the removal until
 * nothing changes would be wrong here: in `<!-<!-- x -->- <script>…`, the script after the
 * first comment is real and runs, so it must stay visible to the check.
 */
function withoutComments(html) {
  let result = '';
  let position = 0;
  for (;;) {
    const start = html.indexOf('<!--', position);
    if (start === -1) return result + html.slice(position);
    result += html.slice(position, start);
    const end = html.indexOf('-->', start + 4);
    if (end === -1) return result;
    position = end + 3;
  }
}

function htmlProblems(raw) {
  const found = [];
  const html = withoutComments(raw);

  // Inline scripts, with their body removed before scanning tags, so text inside is not parsed.
  for (const [, attrText] of html.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const attrs = attributes(attrText);
    if ('src' in attrs) continue;
    const type = (attrs.type ?? '').toLowerCase().split(';')[0].trim();
    if (EXECUTABLE_SCRIPT_TYPES.has(type)) {
      found.push(`inline script${attrs.id ? ` #${attrs.id}` : ''}`);
    }
  }
  // End tags may carry spaces or junk before `>` (`</script >`), which browsers accept.
  const tagsOnly = html.replace(/(<script\b[^>]*>)[\s\S]*?(<\/script\b[^>]*>)/gi, '$1$2');

  for (const [, css] of tagsOnly.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\b[^>]*>/gi)) {
    found.push(...cssProblems(css, '<style>'));
  }
  const markup = tagsOnly.replace(/(<style\b[^>]*>)[\s\S]*?(<\/style\b[^>]*>)/gi, '$1$2');

  for (const [, name, attrText] of markup.matchAll(TAG)) {
    const tag = name.toLowerCase();
    const attrs = attributes(attrText);

    for (const attribute of Object.keys(attrs)) {
      if (/^on[a-z]+$/.test(attribute))
        found.push(`inline event handler ${attribute}= on <${tag}>`);
    }
    for (const attribute of URL_ATTRIBUTES) {
      if (attrs[attribute] !== undefined && isScriptUrl(attrs[attribute])) {
        found.push(`javascript: URL in <${tag} ${attribute}>`);
      }
    }
    if (attrs.style) found.push(...cssProblems(attrs.style, `<${tag} style>`));

    if (!RESOURCE_TAGS.has(tag)) continue;
    if (tag === 'link') {
      const rels = (attrs.rel ?? '').toLowerCase().split(/\s+/);
      if (!rels.some((rel) => LOADING_RELS.has(rel))) continue;
    }
    for (const attribute of ['src', 'href', 'srcset', 'data']) {
      const value = attrs[attribute];
      if (value === undefined) continue;
      const urls =
        attribute === 'srcset'
          ? value.split(',').map((part) => part.trim().split(/\s+/)[0])
          : [value];
      for (const url of urls) {
        if (isBlockedUrl(url)) {
          found.push(`blocked resource <${tag} ${attribute}="${url.slice(0, 60)}">`);
        }
      }
    }
  }
  return found;
}

async function files(folder, extension) {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => join(entry.parentPath, entry.name));
}

const pages = await files(root, '.html');
if (pages.length === 0) {
  console.error(`check-csp: no HTML files under ${root}`);
  process.exit(1);
}

let failures = 0;
const report = (file, problems) => {
  for (const problem of problems) {
    console.error(`${relative(root, file)}: ${problem}`);
    failures += 1;
  }
};
for (const page of pages) report(page, htmlProblems(await readFile(page, 'utf8')));
for (const sheet of await files(root, '.css')) {
  report(sheet, cssProblems(await readFile(sheet, 'utf8'), 'stylesheet'));
}

if (failures > 0) {
  console.error(`check-csp: ${failures} problem(s) would break under the Content-Security-Policy.`);
  process.exit(1);
}
console.log(`check-csp: ${pages.length} pages OK under the Content-Security-Policy.`);
