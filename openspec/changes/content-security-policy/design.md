# Design

## Context

- Static prerendered Angular 22 site; the server sends the security headers and lives outside this
  repository. ci-web checks headers after deployment and will check the CSP (CW-3).
- Build output today (`dist/portfolio/browser/<locale>/…`): inline scripts from hydration event
  replay (`ng-event-dispatch-contract` plus a bootstrap call), the Beasties critical-CSS swap
  (`link[data-beasties-media]` …) and the `ng-state` JSON block; inline `<style>` blocks from
  component styles and `style` attributes (`--rise-index`) in the headline.
- `public/theme-init.js` is already a same-origin file loaded with `<script src>`.
- A trial build with `withNoIncrementalHydration()` and `inlineCritical: false` left only the
  `ng-state` JSON block as inline `<script>` in every page.

## Goals / Non-Goals

**Goals:**

- `script-src 'self'` with no hashes or nonces, so the policy is the same for every build and can
  be a fixed server header.
- One source of truth for the policy, used by the local server and copied to the hosting.
- The build fails before a page that would break under the policy can be deployed.

**Non-Goals:**

- Nonces (they need a server per request) and Angular's `autoCsp` (experimental, a hash-based
  `<meta>` that changes per build and cannot carry `frame-ancestors`).

## Decisions

### 1. Remove the inline scripts at the source

- `provideClientHydration(withNoIncrementalHydration())` in `app.config.ts`. Angular 22 enables
  incremental hydration by default, and with it event replay, whose dispatch contract is an inline
  script. The site has no `@defer (hydrate …)` blocks, so full hydration is unchanged; links work
  before hydration because they are real `<a href>` elements.
- Production `optimization.styles.inlineCritical: false` in `angular.json` (keeping `minify`, and
  `scripts` and `fonts` optimization on). The Beasties swap script disappears and the global
  stylesheet (about 2 KB gzip) is a normal `<link rel="stylesheet">`.

### 2. Policy module

`scripts/csp.mjs` exports `CONTENT_SECURITY_POLICY` (the string in the spec) built from an ordered
list of directives, with a comment explaining each choice and that the hosting must send the same
value. `serve-dist.mjs` imports it and adds the header to every response (it only matters on
documents and is harmless on assets).

### 3. Build check

`scripts/check-csp.mjs` (Node only, no dependency) walks `dist/portfolio/browser/**/*.html` and,
with regular expressions on the serialized HTML Angular produces, reports:

- `<script>` without `src` whose `type` is not `application/json`;
- attributes matching `on<event>=` inside tags;
- `src`/`href` of `script`, `link` (stylesheet, preload, modulepreload, icon), `img` and `source`
  pointing to `http(s)://` or `//` (another origin); `<a href>` is ignored.

It prints one `file: problem` line per finding and exits non-zero. `package.json` gets
`"postbuild": "node scripts/check-csp.mjs"`, so `npm run build` (and CI, which runs it) fails. It
joins knip's entry points if knip reports it as unused. A fixture-based self-test was considered
and left out to keep tooling minimal; the task verifies the check once against a deliberately
broken copy of a page.

### 4. Documentation

CLAUDE.md "Hosting constraints": the policy lives in `scripts/csp.mjs`, the hosting sends it,
`npm start` applies it, and the rules for pages (no inline scripts or handlers, same-origin
resources, inline styles allowed). The "will be defined later" wording goes.

## Risks / Trade-offs

- [A future Angular update reintroduces an inline script] → The build check fails and names it.
- [Clicks on the theme or menu button before hydration are ignored] → Hydration is quick on this
  small page; links work regardless; a second tap works.
- [The server's header drifts from `scripts/csp.mjs`] → CW-3 compares the served header; until then
  the owner copies it by hand.
- [`'unsafe-inline'` for styles] → Allows CSS injection only, not script execution; accepted.

## Migration Plan

1. Merge and deploy: no header yet, so visitors only see the two Angular settings change.
2. The owner adds the header on the hosting with the value from `scripts/csp.mjs` and checks the
   live site; CW-3 automates the check.

Rollback: remove the header on the server; revert the commit if needed.
