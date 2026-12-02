# Tasks

## 1. Build output without inline scripts

- [x] 1.1 Add `withNoIncrementalHydration()` to `provideClientHydration` and set production `optimization` with `styles.inlineCritical: false` (keeping minification and script and font optimization); run `npm run build` and verify that the only inline `<script>` left in `dist/portfolio/browser/{en,es}/**/*.html` is the `ng-state` JSON block, and that `npm run test:ci` still passes

## 2. Policy and checks

- [x] 2.1 Add `scripts/csp.mjs` with the policy from the spec, and send it from `scripts/serve-dist.mjs` on every response; verify with `npm start` and `curl -I` that `/es/` carries the header
- [x] 2.2 Add `scripts/check-csp.mjs` (inline executable scripts, inline handlers, external script, style, font and image sources) and `"postbuild": "node scripts/check-csp.mjs"`; verify it passes on the real build and fails, naming the page, on a copy of a page with an inline script, an `onclick` and an external stylesheet; keep knip green

## 3. Verification

- [x] 3.1 Owner's browser check with `npm start` (policy enforced): `/es/`, `/en/`, a project page and `/en/projects/anvi` with DevTools open show no CSP violation; theme toggle, language switcher, section links and the phone menu work
- [x] 3.2 Update CLAUDE.md's hosting constraints (policy file, server must send it, rules for pages), run the code-reviewer agent and verify each spec requirement against the code and the build, then `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK; the owner adds the header on the hosting from `scripts/csp.mjs`; archive the change; close PF-9 and tell CW-3 the policy exists.
