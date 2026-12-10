# Proposal

## Why

The site is called modular-forge, but its look (a lemon-and-indigo palette with a soft serif) says
nothing about a forge. A redesign around the forge itself gives the portfolio an identity of its
own: a dark, warm workshop where sparks come and go behind the content, and the page ends at the
hearth, where the things being made lie on the workbench.

The references were studied for inspiration only (PF-20), and none of their assets, art, code or
text is copied:

- memoriasdepez.com: a quiet ambient background that never competes with the content, and a page
  that ends in a scene (there, the sea floor above the footer), so scrolling down feels like
  arriving somewhere.
- techsy.io: products shown as proof that they are running. This part is left for a later change
  (see Out of scope).

## What Changes

- **BREAKING (visual):** a new forge palette replaces the Haishoku Soukan combination: Soot and
  Hearth (warm near-black browns) for backgrounds, Pale Lemon for text, Peach Red for links and
  accents, a new Amber for sparks and glow, Green as patina and Nile Blue as quench water. A new Ash
  becomes the light theme background. Deep Indigo leaves the text palette.
- The dark theme becomes the primary theme: the site shows it by default and switches to the light
  theme when the visitor's system prefers a light colour scheme. The theme toggle and the stored
  choice keep working as today.
- Display headings change from Fraunces to Big Shoulders Display, self-hosted with its licence.
  Inter and JetBrains Mono stay.
- Link, bold-marker and focus colours are redefined for the new palette, and every text pair keeps
  WCAG 2.2 AA contrast in both themes.
- Ambient sparks: small points of light appear and fade at random behind the content. They never
  flash more than three times per second, pause while the page is hidden and do not run with
  reduced motion.
- A motion toggle in the header lets any visitor stop and resume the site's ongoing decorative
  animations (WCAG 2.2.2), and the choice is remembered in the browser like the theme.
- The footer gains a decorative forge scene: the forge with its coal, the anvil, a tool cabinet, a
  quench tub and a workbench holding the kinds of things made at the forge. It is hidden from
  assistive technology, recomposes on narrow screens and stays still with reduced motion.

## Out of scope

- The techsy-style product blocks (a mono eyebrow and a strip of real facts per project) and any
  other change to the projects section. They go to a separate change.
- New project kinds (chips, videos, designs, 3D prints). On the workbench they are decoration, and
  the `kind` field of the projects data does not change.
- A forge room drawn behind the content: the content sits on the plain dark background with the
  sparks, and the room appears only in the footer scene.
- Changes to the page structure, the sections, their texts or the language switcher.
- Translating more than the new visible texts (the motion toggle's names) into Spanish.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `visual-theme`: the palette, the default theme, the contrast pairs, the display font, link,
  bold-marker and focus colours, and motion change. New requirements cover the ambient sparks, the
  motion toggle and remembering its choice.
- `site-shell`: the header lists the motion toggle and the phone menu holds it, and the footer
  gains the forge scene.

## Impact

- Styles: the design tokens in `src/styles.scss` (dark tokens become the base, the light ones go
  under `prefers-color-scheme: light` and the forced-light attribute) and every component style that
  names a palette colour.
- Fonts: the Big Shoulders Display font files and their SIL Open Font License under `public/fonts/`,
  replacing Fraunces, and the fonts README.
- Components: a new ambient sparks layer, a motion toggle in the header (and its phone menu), the
  forge scene in the footer as same-origin SVG, and `public/theme-init.js` if the stored motion
  choice must apply before the first paint.
- i18n: the motion toggle's accessible names in English and Spanish (`messages.es.xlf`).
- Tests: specs for the motion toggle, the sparks' reduced-motion and paused behaviour, and the
  footer scene being hidden from assistive technology.
- Content-Security-Policy: no change. The sparks and the scene are same-origin script and SVG, with
  no inline script.
- Dependencies: none. Angular, CSS and SVG cover the sparks and the scene, and the font is a static
  asset, not a package.
