// The site's Content-Security-Policy, the single source for every place that sends it:
// scripts/serve-dist.mjs (npm start) adds it to every response, and the hosting server must send
// exactly this value as the Content-Security-Policy header (configured outside this repository).
// scripts/check-csp.mjs fails the build if a page would break under it.

/** Directives in the order they are sent. */
const DIRECTIVES = [
  // Nothing is allowed unless a directive below allows it.
  ['default-src', "'none'"],
  // Same-origin script files only: no inline scripts, no eval, no third parties.
  ['script-src', "'self'"],
  // Angular inserts component styles inline (<style> and style attributes); this allows CSS
  // only, never script execution.
  ['style-src', "'self' 'unsafe-inline'"],
  ['img-src', "'self'"],
  ['font-src', "'self'"],
  ['connect-src', "'self'"],
  // The in-page YouTube player (project gallery), loaded only when the visitor plays the video.
  ['frame-src', 'https://www.youtube-nocookie.com'],
  // No <base> pointing elsewhere, no forms (contact is a mailto: link), no framing by other
  // sites and no plugins.
  ['base-uri', "'self'"],
  ['form-action', "'none'"],
  ['frame-ancestors', "'none'"],
  ['object-src', "'none'"],
];

/** The policy as the header value. */
export const CONTENT_SECURITY_POLICY = DIRECTIVES.map(([name, value]) => `${name} ${value}`).join(
  '; ',
);
