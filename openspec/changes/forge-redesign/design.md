# Design

## Context

- The look comes from a design canvas made with Claude for PF-20 and approved by the user. It has
  the home page in both themes at 1440 px and 390 px, the phone menu, the project detail page at
  1440 px and 390 px, the forge scene at 1440, 768 and 320 px in both themes, and a token sheet.
  The values that implementation needs are recorded in this document, so the canvas is a visual
  reference and not a dependency.
- Themes today: `src/styles.scss` applies the light roles on `:root`, the dark roles under
  `prefers-color-scheme: dark` unless `data-theme='light'`, and either set when `data-theme` forces
  it. `public/theme-init.js` sets `data-theme` from `localStorage` (`theme`) before the first
  paint and adds `html.js`. `ThemeToggle` lives in the `SectionNav` list, so the phone menu holds
  it.
- Fonts are self-hosted: Latin `woff2` subsets from the Google Fonts CSS API with their `OFL.txt`,
  documented in `public/fonts/README.md`. Fraunces is used for display text, in italic for the
  brand and for the hero's closing words.
- The palette names (`--color-indigo` and the rest) are used in `src/styles.scss` and in
  `project-gallery.scss`. Every other style uses role tokens.
- Constraints: static prerender with no server at runtime, the CSP in `scripts/csp.mjs` (no inline
  script, same-origin assets, inline styles allowed), Baseline Widely available, and WCAG 2.2 AA.

## Goals / Non-Goals

**Goals:**

- Change the identity through tokens and a few new shell components, leaving the page structure,
  routes, data and copy as they are.
- Keep every ongoing animation under three switches: no script, reduced motion and the motion
  toggle.
- Prerender the sparks and the scene with the rest of the page, so the HTML is the same on the
  server and in the browser.

**Non-Goals:**

- Changing the carousel or gallery behaviour. Both keep their current logic and specs and are only
  restyled.
- A metric-matched fallback font, unless the build shows a visible layout shift (see Risks).

## Decisions

### 1. Dark-first tokens

The dark roles become the base on `:root` with `color-scheme: dark`. The light roles apply under
`@media (prefers-color-scheme: light)` unless `data-theme='dark'` is set, and whenever
`data-theme='light'` is set. A browser that reports no preference therefore gets dark, as the spec
asks. `ThemeToggle` reads `(prefers-color-scheme: light)` for its initial state and falls back to
dark when `matchMedia` is missing. `theme-init.js` does not change for the theme.

Alternative: keep light as the base and flip only the default. Rejected, because the dark theme is
the primary one, and keeping it as the base avoids a media query on the common path.

### 2. Palette tokens and roles

The palette names are replaced: `--color-soot` `#17110d`, `--color-hearth` `#231913`,
`--color-ash` `#f4ead8`, `--color-lemon` `#ffefae`, `--color-peach` `#f15a30`, `--color-amber`
`#ffb454`, `--color-green` `#489b6e` and `--color-nile` `#bce4e5`. The roles keep their names, so
components do not change:

| Role                          | Dark        | Light      |
| ----------------------------- | ----------- | ---------- |
| `--color-bg`                  | soot        | ash        |
| `--color-surface`             | hearth      | soot 5 %   |
| `--color-ink`                 | lemon       | soot       |
| `--color-ink-soft`            | lemon 78 %  | soot 78 %  |
| `--color-rule`                | lemon 16 %  | soot 16 %  |
| `--color-link`                | peach       | soot       |
| `--color-link-line`           | peach       | peach      |
| `--color-link-hover-ink`      | soot        | soot       |
| `--color-mark`                | green 50 %  | amber 50 % |
| `--color-tag-bg`              | nile 12 %   | soot 7 %   |
| `--color-tag-ink`             | lemon       | soot       |
| `--color-accent`              | peach       | peach      |
| `--color-eyebrow` (new)       | amber       | soot       |
| `--color-emphasis` (new)      | peach       | soot       |
| `--color-emphasis-line` (new) | transparent | peach      |
| `--color-focus`               | lemon       | soot       |

Contrast was computed for every text pair (`visual-theme` delta). The weakest ones are Peach Red
links on Hearth (5.1:1) and Pale Lemon on 60 % Green over Soot (5.9:1). The marker uses 50 %, which
reaches 7.2:1.

### 3. Big Shoulders Display replaces Fraunces

`big-shoulders-display/big-shoulders-display-latin.woff2` is the variable `wght` 700–900 Latin face
from the Google Fonts CSS API (`family=Big+Shoulders+Display:wght@700..900`), downloaded with the
same method and user agent as the other families. Its `OFL.txt` comes from the family's folder in
the Google Fonts repository. The README table and its source command list it, and they no longer
list Fraunces. Display text is uppercase with a line height of 0.95. The approved scale is display
clamp 56–104 px (weight 900), section 64 px and title 40 px (weight 800).

The family has no italic. The brand drops its italic, and the hero's closing words ("from idea to
store.") change their emphasis from italic to colour: Peach Red in the dark theme and a Peach Red
underline in the light theme, where Peach Red cannot be text. The `italic` flag of the headline
words stays in the code under a new name for that emphasis, so the translation units do not change.

Alternative: the newer `Big Shoulders` family with an optical-size axis. Rejected: the spec names
the Display cut, which is the size used, and one axis is enough.

### 4. Sparks as prerendered DOM with CSS animation

An `AmbientSparks` component in the app shell (`app.html`) draws two bands on the page's side
margins. Each band ends 14 px before the text starts: the page gutter on narrow screens, the space
beside the content on wide ones. Each band holds 16 sparks. The footer holds 14 more embers above
the scene. Each spark is a `span` whose position, size, delay, duration and colour are inline
custom properties, from a fixed list computed in TypeScript. The list is deterministic (no
`Math.random`), so the prerendered HTML and hydration match. The parameters come from the approved
design:

- Size 3–6 px, with a glow in the spark's own colour (10 px in the dark theme, 6 px in the light
  theme, and 6 px below 76rem, where the margin is only the page gutter).
- Duration 2.8–5.6 s, with staggered delays. Each spark appears in about 12 % of its life, rises
  28 px and fades. Footer embers rise 90 px.
- In the margins, the vertical position follows the square root of a uniform spread, so there are
  more sparks toward the end of the page.
- Colours: Amber, Pale Lemon and Peach Red in the dark theme, Peach Red and Amber in the light
  theme.
- Only `opacity` and `transform` change, so the animations stay on the compositor.

The keyframes run only under `html.js` and `prefers-reduced-motion: no-preference`, and stop under
`html[data-motion='paused']`. With no script, reduced motion or paused, the sparks are hidden
(`opacity: 0`) rather than removed, so the markup never differs. The component also listens to
`visibilitychange` (in `afterNextRender`) and sets `animation-play-state: paused` while the page is
hidden, which makes the spec's hidden-tab rule explicit and testable. The layer is `aria-hidden`
with `pointer-events: none`.

One spark goes through one appear-and-fade cycle in at least 2.8 s, so no spark comes close to
three flashes per second. Sparks never overlap each other's area enough to add up.

Alternative: one `<canvas>` with a `requestAnimationFrame` loop, as in the reference. Rejected: it
needs its own loop, pause and resize logic, renders nothing at prerender time, and is harder to
test. A few dozen CSS animations of `opacity` and `transform` are cheap.

### 5. Motion toggle

`MotionToggle` mirrors `ThemeToggle`:

- It is a button in the `SectionNav` list, right after the theme toggle, so it is also in the phone
  menu. Its icon is pause or play with a small spark, so it is not confused with the sun and moon.
- Its accessible name says what it will do ("Pause animations" or "Resume animations",
  `$localize`, translated to Spanish).
- It sets `data-motion='paused'` on the root element and stores `motion=paused` in `localStorage`.
  Resuming removes both. Blocked storage is caught, as in the theme toggle.

`theme-init.js` also applies `data-motion` before the first paint, so a stored pause never shows a
spark.

The toggle is hidden without script (the `html.js` pattern the theme toggle uses) and under
`prefers-reduced-motion: reduce` (a CSS media query), where the animations never run.

### 6. Forge scene as inline SVG in a footer component

`ForgeScene` holds the approved scene as inline SVG in its template, one `svg` per piece (tool
cabinet, coal pile, forge, anvil, workbench, quench tub) in a flex row resting on a floor band,
inside `SiteFooter` above the current footer content.

- **Colours:** custom properties per theme. In the dark theme the bodies are Pale Lemon at 10–30 %
  over Soot. In the light theme they are Soot silhouettes, the scene seen against the light. Glows
  use Amber and Peach Red, and the water uses Nile Blue.
- **Animation:** the coal glow, flames and steam animate under the same rules as the sparks.
- **Narrow screens:** container size queries (Baseline Widely available) hide pieces as the footer
  narrows. Below 1300 px the workbench goes, below 1060 px the cabinet and tub, and below 640 px
  the coal. The forge and anvil take at most 46 % of the width each.
- **Accessibility:** the component is `aria-hidden` and holds nothing focusable.
- **Gradients:** the scene appears once per page, so its gradient ids are unique.

Alternative: one raster image per theme. Rejected: it cannot use the theme tokens, recompose by
width or animate the coal, and it weighs more than the SVG.

### 7. Restyling pages to the approved design

The header, hero, sections, carousel cards, detail page and gallery keep their components and
behaviour, and get the new tokens, type and surfaces:

- Cards and panels use Hearth with a 1 px rule and a 10 px radius.
- Eyebrows use JetBrains Mono in `--color-eyebrow`.
- The hero portrait keeps its offset Peach Red frame.
- The footer gets a warm radial Peach Red glow at 18 % behind the scene.
- Project status becomes a mono pill on the detail page.

### 8. Tests

- Unit specs cover the observable rules:
  - The dark default and the light system preference (`ThemeToggle`, `theme-init`).
  - The motion toggle's names in both languages, its attribute and storage, and blocked storage.
  - `theme-init` applying `data-motion`.
  - The sparks and the scene being `aria-hidden`, holding no focusable element and having
    `pointer-events: none`.
  - The sparks' fixed count and the pause while the page is hidden.
- The rules that only CSS enforces are checked in a browser at 320, 768 and 1440 px in both themes:
  reduced motion, paused, no script, contrast and the scene's recomposition.

## Risks / Trade-offs

- **Layout shift when the condensed display font replaces a wider fallback.** Display text is
  large, so the swap could move the hero. → Keep `font-display: swap` and measure CLS on the built
  page. If it is visible, add a metric-adjusted fallback `@font-face` (`size-adjust`) as a
  follow-up.
- **A spark too close to text on a narrow screen.** → Each band ends 14 px before the text and the
  glow is shorter below 76rem, so no spark or glow reaches text (measured at 320 to 1440 px). Cards
  that scroll into the gutter cover the sparks with an opaque Hearth panel in the dark theme; in the
  light theme Soot text over a Peach Red or Amber spark still reaches 5.6:1.
- **Decorative motion that annoys some visitors.** → The motion toggle, the reduced-motion
  preference and remembering the pause cover that, and no animation runs without script.
- **Paint cost of 46 animated elements plus the scene.** → Animations change only `opacity` and
  `transform`, and stop while the page is hidden. If profiling on a phone shows jank, reduce the
  count on narrow screens.
- **The light theme draws the forge as silhouettes** and may feel less warm than the dark theme. →
  This is accepted as the approved "workshop by day".
- **Removing Fraunces deletes files this change did not create.** → The proposal, which the user
  approved, plans the removal, and the task asks again before deleting.

## Migration Plan

There is no migration: it is a static deploy of a new build, and rolling back means reverting the
merge. A visitor who chose a theme keeps that choice, because the storage key does not change. The
new `motion` key only exists after someone uses the toggle.
