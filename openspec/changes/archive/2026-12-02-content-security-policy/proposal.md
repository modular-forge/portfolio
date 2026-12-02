# Proposal

## Why

The site is public and static, and it should limit what a browser runs on its pages even if a
future change or a compromised file tried to inject a script. A Content-Security-Policy does that,
but today Angular's prerender output contains inline scripts that a strict policy would block, so
the policy cannot be switched on as it is. ci-web will check the header after each deployment
(CW-3) once the site has one.

## What Changes

- Make the build output free of executable inline scripts:
  - turn off Angular's incremental hydration, whose event-replay script is inline (the site uses no
    deferred hydration, so the whole page still hydrates at once; only clicks on the two buttons
    in the instant before the JavaScript loads are not replayed);
  - turn off critical-CSS inlining, whose stylesheet swap is an inline script (the global
    stylesheet is about 2 KB compressed and loads as a normal stylesheet).
- Define the site's policy once, in the repository:
  `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self';
  font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'none';
  frame-ancestors 'none'; object-src 'none'`.
  `style-src` keeps `'unsafe-inline'` because Angular inserts component styles inline; scripts,
  the real risk, are limited to same-origin files.
- `npm start` sends the policy as a header, so every page can be checked locally under it.
- Every build fails if a page has an executable inline script, an inline event handler, or loads a
  script, stylesheet, font or image from another origin.

### Out of scope

- Configuring the header on the hosting server: it lives outside this repository; the owner applies
  the policy from the repository file, and ci-web's check comes with CW-3.
- Other security headers (already set by the server), reporting endpoints (`report-to`) and
  Trusted Types.
- Removing `'unsafe-inline'` from `style-src` (not possible with Angular's inline component styles
  on static hosting).

## Capabilities

### New Capabilities

- `content-security`: the site's Content-Security-Policy, the rules the build output must follow to
  work under it, and how it is checked locally and at build time.

### Modified Capabilities

None. Hydration and CSS loading are implementation details; no visitor-facing requirement changes.

## Impact

- Code: `src/app/app.config.ts` (hydration feature), `angular.json` (production optimization:
  `inlineCritical: false`), new `scripts/csp.mjs` (policy) and `scripts/check-csp.mjs` (build
  check), `scripts/serve-dist.mjs` (header), `package.json` (`postbuild` script), CLAUDE.md
  (hosting constraints).
- Dependencies: none. CI files: unchanged; the check runs inside `npm run build`, which ci-web
  already runs.
- Performance: no critical CSS inlined (one small render-blocking stylesheet) and no event replay.
- Security: the policy itself is public by nature (it is sent to every visitor).
