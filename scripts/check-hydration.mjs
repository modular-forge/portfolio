// Fails the build if a prerendered page would not hydrate: Angular marks a component it cannot
// hydrate with `ngskiphydration` (for example i18n blocks without hydration's i18n support), and
// the browser then throws away its prerendered DOM and renders it again, so the page empties and
// shifts while it starts. Every prerendered page must carry hydration data on <app-root> and skip
// nothing. The client-side fallback (index.csr.html) is the only page not prerendered: it has
// nothing to hydrate. Any other page without a server context fails.
// Runs after `npm run build` (postbuild).
// Usage: node scripts/check-hydration.mjs [folder], default dist/portfolio/browser.

import { readdir, readFile } from 'node:fs/promises';
import { basename, join, relative } from 'node:path';

const root = process.argv[2] ?? 'dist/portfolio/browser';

/** The client-side fallback page, written by the build without prerendering. */
const CLIENT_FALLBACK = 'index.csr.html';

/** Why a prerendered page would not hydrate; empty when it would. */
function hydrationProblems(html) {
  const appRoot = /<app-root\b[^>]*>/i.exec(html)?.[0];
  if (appRoot === undefined) return ['no <app-root>'];
  if (!/\bng-server-context=/i.test(appRoot)) return ['<app-root> has no server context'];
  const found = [];
  // Only as an attribute inside a tag, so the word in page text never counts.
  if (/<[a-z][^>]*\sngskiphydration\b/i.test(html)) {
    found.push('a component skips hydration (ngskiphydration)');
  }
  if (!/\bngh="\d+"/.test(appRoot)) found.push('<app-root> has no hydration data (ngh)');
  // The transfer state as Angular 22 serializes it: an empty list means nothing was annotated.
  if (/"__nghData__":\[\]/.test(html)) found.push('the hydration state is empty (__nghData__)');
  return found;
}

const pages = (await readdir(root, { withFileTypes: true, recursive: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((page) => basename(page) !== CLIENT_FALLBACK);

if (pages.length === 0) {
  console.error(`check-hydration: no prerendered page under ${root}`);
  process.exit(1);
}

let failures = 0;
for (const page of pages) {
  for (const problem of hydrationProblems(await readFile(page, 'utf8'))) {
    console.error(`${relative(root, page)}: ${problem}`);
    failures += 1;
  }
}

if (failures > 0) {
  console.error(`check-hydration: ${failures} problem(s); those pages render again on start.`);
  process.exit(1);
}
console.log(`check-hydration: ${pages.length} prerendered pages hydrate.`);
