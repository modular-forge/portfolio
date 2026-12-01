# Design

## Context

- The shell (`src/app/app.html`) is still Angular's generated placeholder plus a minimal header with
  the language switcher; `app.routes.ts` is empty, so `/en/` and `/es/` prerender the placeholder.
- Design tokens, the light/dark roles and the `[data-theme]` override already exist in
  `src/styles.scss` (`visual-theme`); global link, bold-marker, focus and `.text-rise` styles too.
- One prerendered build per locale (`/en/`, `/es/`), static hosting, no server at runtime. Files in
  `public/` are copied into each locale folder, and each build sets `<base href>` to its prefix.
- A Content-Security-Policy is planned (PF-9): no inline `<script>`, only same-origin files.
- The approved canvas and copy are summarised in the user's design notes; the specs of this change
  hold the visitor-facing behaviour.

## Goals / Non-Goals

**Goals:**

- A shell (header, main, footer) that later sections and the project detail page reuse unchanged,
  with a place in the header for the section navigation that PF-5…PF-8 fill in.
- A theme toggle that never flashes the wrong theme and stays CSP-compatible.
- A hero that prerenders complete in each language and has no layout shift.

**Non-Goals:**

- A navigation component or phone menu (arrives with the first section).
- Image build tooling: the portrait is processed once, outside the build.

## Decisions

### 1. Home page as a lazy route, shell in `App`

`app.routes.ts` gets `{ path: '', loadComponent: () => import('./home/home') }`. `App` renders
`<app-site-header>`, `<main id="main"><router-outlet /></main>` and `<app-site-footer>`. Header and
footer are components under `src/app/layout/`; the home page lives in `src/app/home/`.
Alternative: put the hero straight into `App`. Rejected: the project detail route (PF-7) needs the
same shell with different content.

### 2. Theme: same-origin script in `<head>` plus a toggle component

- `public/theme-init.js` (a few lines, no module, loaded with a plain blocking
  `<script src="theme-init.js">` in `<head>` of `src/index.html`, before the stylesheet) reads
  `localStorage['theme']`; if it is `light` or `dark` it sets `data-theme` on `<html>`. It also adds
  `class="js"` to `<html>`. Every storage access is wrapped in `try/catch`.
- `ThemeToggle` (`src/app/layout/theme-toggle/`) is a `<button type="button">`. After the first
  render in the browser (`afterNextRender`) it reads the effective theme: `data-theme` if set,
  otherwise `matchMedia('(prefers-color-scheme: dark)')`. On click it sets `data-theme` on
  `document.documentElement` and writes the value to `localStorage`. Its accessible name
  ("Switch to dark theme" / "Switch to light theme", localized) and its icon come from a signal.
- CSS hides the toggle unless `html.js` is present, so without JavaScript no dead control shows.
- `color-scheme` follows `[data-theme]` already (styles.scss), so browser UI switches too.

Alternatives: an inline script (blocked by the future CSP, would need a hash per build); Angular's
`scripts` option in `angular.json` (injected at the end of `<body>`, too late to avoid the flash);
a cookie (would be sent with every request for no benefit); a three-state toggle with "system"
(more UI than the design shows; clearing site data returns to the system preference).

### 3. Language switcher as a two-cell control

The existing component keeps its URL logic. The template becomes a `<nav aria-label>` with two
cells in fixed order `ES | EN`: the current locale is a `<span aria-current="true" lang>` styled as
selected (ink background, bg-colour text); the other is the existing `<a [href] hreflang lang>` with
visible text `EN`/`ES` and `aria-label` set to the language's own name ("English", "Español").
Cells are 44 × 44 px, JetBrains Mono, 1 px ink border on the group. Unit tests change from "link
text is Español" to "accessible name is Español, visible text is ES".

### 4. Headline built from localized sentences, split into words

The headline is two `$localize` messages: the plain part ("I build mobile and full-stack apps with
Angular,") and the italic part ("from idea to store."). A computed list splits each by spaces into
words rendered as `<span class="text-rise" aria-hidden="true" style="--rise-index: n">`; the italic
part's words also get `font-style: italic` and `SOFT 100`. The `<h1>` holds a visually hidden copy
of the whole sentence for assistive technology and crawlers. This keeps translation whole-sentence
(one unit per part, not per word) and satisfies "Heading reads as one sentence".
Alternative: one `i18n` block with per-word `<span>` placeholders. Rejected: the translator would
have to keep a word-for-word structure that Spanish does not share.

### 5. Portrait files

From the original JPEG (726 × 730, no EXIF), a one-off image tool crops a 4:5 portrait centred on
the face and writes two WebP files without metadata: `public/portrait/jesus-garcia-perez-336.webp`
(336 × 420) and `-584.webp` (584 × 730, the largest the source allows). The template uses a plain
`<img>` with `srcset`/`sizes`, `width`/`height` (4:5, reserves space), `fetchpriority="high"` and a
localized `alt`. WebP is Baseline Widely available, so no `<picture>` fallback. The original JPEG is
not committed.
Alternative: `NgOptimizedImage`. Rejected for now: without an image CDN loader it does not build a
`srcset`, so it adds nothing over the plain attributes here.

### 6. Hero layout

CSS grid on the hero: one column by default (eyebrow, h1, lead, photo); from a container width of
about 64rem, two columns `minmax(0, 1fr) min(21.25rem, 30%)` with the photo aligned to the end, as in
the canvas (700 px | 340 px, gap 64 px). The peach frame is a `::after` pseudo-element offset 14 px
right and down behind the image. Sizes come from the existing `--text-*` and `--space-*` tokens;
side padding is 20 px on phones and 48 px from the desktop breakpoint.

### 7. Page metadata per route

`PageMetadata` reads `title` and `description` from the activated route's `data` (localized with
`$localize` in the route definition) and falls back to the current site-wide texts. The home route
provides "Jesús García Pérez · Angular developer" / "Jesús García Pérez · desarrollador Angular" and
a role description. Later routes add their own without touching the service.

### 8. Footer

`© {{ year }} modular-forge`, where `year` is computed once when the component is created; at
prerender time that is the build year. The address and the `mailto:` with an `encodeURIComponent`
subject come from one constant in `src/app/contact/contact.ts`, as CLAUDE.md asks, so PF-8 reuses
it.

## Risks / Trade-offs

- [The blocking head script costs one extra request before first paint] → It is a few hundred bytes
  from the same origin, cacheable; the alternative is a visible flash.
- [`aria-label` "English" on a link whose visible text is "EN" could fail "label in name" checks] →
  The visible text is the start of the name ("EN" → "English"); if an audit flags it, drop the
  `aria-label` and put the full name in a visually hidden span inside the link, next to an
  `aria-hidden` visible code.
- [A word-per-span heading can break unusually in some languages] → Words keep normal spacing and
  wrap; `text-wrap: balance` already applies to headings.
- [The headline words carry a prerendered inline `style` with `--rise-index`, which a strict
  `style-src` policy blocks] → PF-9 must allow it (`style-src-attr 'unsafe-inline'` or hashes), or
  the stagger moves to CSS. Angular's own prerender output already needs inline-script allowances
  (event dispatch contract, critical-CSS swap), so PF-9 has to deal with inline content anyway.
- [Photo crop decided by eye] → The two WebP files are in the PR for review in both themes.

## Migration Plan

Ships with a normal merge and deployment; no hosting change. Rollback is a revert: the theme key in
`localStorage` is ignored by the previous build.
