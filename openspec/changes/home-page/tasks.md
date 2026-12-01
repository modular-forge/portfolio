# Tasks

## 1. Shell and home route

- [x] 1.1 Add the contact constant (`src/app/contact/contact.ts`: address and `mailto:` with an `encodeURIComponent` subject) with its spec, and verify `npx ng test --include src/app/contact/contact.spec.ts --watch=false` passes
- [x] 1.2 Add `SiteFooter` (`src/app/layout/site-footer/`: `© <year> modular-forge` and the address as visible `mailto:` link text, wrapping on narrow screens) with spec-first tests for the year and the link, and verify they pass
- [x] 1.3 Add `SiteHeader` (`src/app/layout/site-header/`: brand `modular·forge` as `routerLink="/"`, slots for the language switcher and the theme toggle, no section links) with tests for the brand link, and verify they pass
- [x] 1.4 Replace the Angular placeholder in `app.html`/`app.scss` with header, `<main id="main"><router-outlet /></main>` and footer; add the lazy `''` route to an empty `Home` component; verify the `App` spec checks one banner, one main and one content-info landmark and that `/en/` and `/es/` prerender without placeholder text (`npm run build`, inspect `dist/portfolio/browser/*/index.html`)

## 2. Language switcher

- [x] 2.1 Update the switcher spec first (two cells in order `ES | EN`, current one not a link and marked `aria-current`, link with visible code, accessible name in its own language, `lang`/`hreflang`), then the template and styles (44 × 44 cells, selected cell inverted, both themes); verify the switcher spec passes and nothing is written to cookies or storage

## 3. Theme toggle

- [x] 3.1 Add `public/theme-init.js` (reads `localStorage.theme`, sets `data-theme` for `light`/`dark`, adds `class="js"`, all storage access in `try/catch`) and load it with a blocking `<script src>` in `<head>` of `src/index.html`; verify after `npm run build` that each locale's `index.html` references its own `theme-init.js` and no inline script exists
- [x] 3.2 Add `ThemeToggle` (`src/app/layout/theme-toggle/`) with spec-first tests: initial state from `data-theme` or the system preference, click switches `data-theme` and stores the value, localized accessible name, moon/sun icon, storage errors swallowed; hide it without `html.js`; verify the spec passes
- [x] 3.3 Wire the toggle into the header and check in a real browser (both locales, both system schemes): no flash of the other theme on reload after choosing, the choice survives `/en/` → `/es/`, keyboard toggling keeps a visible focus ring, the toggle is hidden with JavaScript disabled

## 4. Hero

- [x] 4.1 Generate the portrait files once from the original photo (4:5 crop centred on the face, `public/portrait/jesus-garcia-perez-336.webp` and `-584.webp`, no metadata); verify dimensions and absence of EXIF with a script, and do not commit the original JPEG (ask the user before deleting it)
- [x] 4.2 Build the `Home` hero spec-first: eyebrow, `<h1>` with a visually hidden full sentence and `aria-hidden` word spans (plain part and italic part from two `$localize` messages), lead paragraph with the name in bold, `<img>` with `srcset`/`sizes`, `width`/`height`, `fetchpriority="high"` and localized `alt`; verify the home spec checks one `h1` whose accessible text is the full sentence, the name in the lead and the `alt`
- [x] 4.3 Style the hero from the design notes (one column on phones, text | photo from the desktop breakpoint, offset peach frame, 20 px / 48 px side padding, existing type tokens) and verify in a browser at 320, 390, 768 and 1440 px in both themes: no horizontal scroll, no layout shift when the image loads, motion off with reduced motion
- [x] 4.4 Run `npm run extract-i18n`, translate every new unit in `src/locale/messages.es.xlf` with the approved Spanish copy, and verify `npm run i18n:check` passes and `npm start` shows the Spanish hero under `/es/`

## 5. Metadata and specs

- [x] 5.1 Make `PageMetadata` read `title`/`description` from route data with the current texts as fallback; give the home route its localized title and description; update its spec first and verify it passes and the prerendered `/es/index.html` has the Spanish title naming Jesús García Pérez
- [ ] 5.2 Update `.claude/rules/i18n.md` (switcher description) and CLAUDE.md's project structure (`layout/`, `home/`, `theme-init.js`) so the docs match the code, and verify `npm run format:check` passes

## 6. Verification

- [ ] 6.1 Check accessibility in a browser on both locales (landmarks, heading announced once, switcher and toggle names, contrast of the selected switcher cell in both themes, 44 px targets) and record the result in the PR description
- [ ] 6.2 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- Review loop and commit per task as CLAUDE.md describes; PR with PF-4 and the change name.
- Archive the change after the merge (`/opsx:archive home-page`).
