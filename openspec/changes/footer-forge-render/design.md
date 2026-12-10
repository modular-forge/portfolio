# Design

## Context

- `ForgeScene` (`src/app/layout/forge-scene/`) draws six inline SVGs in a flex row:
  - the cabinet, the coal pile, the forge, the anvil, the workbench and the tub;
  - each has a fixed CSS width (8 rem to 21.25 rem), and the forge and the anvil are capped at 46 %
    of the row;
  - the host is an inline-size container, so the workbench, then the cabinet and the tub, then the
    coal leave as the footer narrows.
- Its colours come from `--scene-*` tokens, which the theme mixins in `styles.scss` swap. The glow,
  flame and steam shapes and the 14 embers are animated only under `html.js`, without reduced
  motion and not paused.
- The intro's render (`scripts/forge-intro/`, Blender, EEVEE) already models the forge, the tub, the
  workbench with the things made here, the hammer and the tongs procedurally in `props.py`. The anvil
  comes from a generated model (GLB), kept outside the repository and passed by path. There is no
  tool cabinet and no coal pile yet.
- The theme is chosen in one of two ways: by the system preference, or by `data-theme` on `<html>`,
  set before the first paint by `public/theme-init.js`. Without JavaScript only the system
  preference applies.

## Goals / Non-Goals

**Goals:**

- Pieces that read as the same workshop as the intro, sitting on the footer's existing floor strip.
- Only the active theme's images are downloaded, and only near the footer.
- Code and render cannot drift: sizes and overlay anchors come from the render.

**Non-Goals:**

- A full scene image, or a scene that changes with scroll.
- New motion: the overlays keep today's animations and rules.

## Decisions

### 1. One transparent image per piece, in the existing layout

- Each piece is rendered alone, on a transparent background, and shown as an `<img>` in its current
  slot, in the same order and with the same container-query steps. Its width comes from the render
  (§4) and its height follows the image's proportions.
- Alternative considered: one wide and one narrow full-scene image, as the intro does. Rejected with
  the owner: it loses the gradual steps that `site-shell` requires ("add the other elements as the
  width allows").

### 2. Render: `scripts/forge-intro/footer.py`, orthographic and slightly from above

- A new Blender script (`blender -b -P`) builds each piece with `props.py`. It imports the anvil from
  `--anvil <path>`, as `render.py` does, and renders the pieces one at a time.
- The camera is orthographic, with the same tilt for every piece (about 12° down). Pieces rendered
  separately then line up in one row with a consistent view. A perspective camera would show each
  piece from its own vanishing point.
- The camera is framed to each piece's bounds, with a small margin, at one scale for every piece
  (400 px per scene unit at 1×, the intro's units). The pieces keep their real proportions to each
  other instead of each one being stretched to its old drawn width.
- The forge is the intro's with shorter posts and chimney (`props.forge` parameters, defaults
  unchanged): at the shared scale the intro's forge would stand twice as tall as the footer's.
- **Engine:** Cycles. The materials are shared, so the look matches the intro's EEVEE frames, and
  twelve stills make the render time irrelevant.
- **No floor in the renders; the page draws the contact shadow.** The first full render baked a
  shadow-catcher floor into each image, with light linking so only a soft light from above reached
  it. Seen at a 12° tilt, though, that floor fills each image's whole background, and the light's
  broad shadow behind each piece showed as a tinted rectangle around it on the page. The pieces are
  now rendered on pure transparency, and each one gets a soft elliptical shadow in CSS on the
  footer's floor strip (a `--scene-shadow` token per theme), which no crop can cut.
- **New props in `props.py`, in the same low-poly style:**
  - the tool cabinet: a wooden body, open shelves with tools and two doors;
  - the coal pile: an irregular heap with a few glowing pieces.

### 3. Two lightings, one per theme

- **Dark:** the intro's lighting: a warm key from the fire and a dim cool fill, for the Soot
  footer.
- **Light:** the same models under a soft daylight key from above left, with the fire still glowing.
  The pieces then read on Ash, instead of the dark-theme lighting showing dark shapes on a light
  page.
- The owner approves one review sheet per theme, with all six pieces in a row, before the full
  render. It works the same way as the intro's stills.

### 4. Files, sizes and the pieces data

- Each piece is written at 1× and 2× its width:
  `public/forge-scene/<theme>/<piece>-<width>.webp`, WebP with alpha, quality 80.
- The widths at 1×, from the approved sheets, replace the drawing's CSS widths (the row is about
  1060 px instead of about 1290 px, and the owner kept that size):

  | Piece     | Drawing (CSS) | Render (1×) |
  | --------- | ------------- | ----------- |
  | cabinet   | 128           | 112         |
  | coal      | 110           | 140         |
  | forge     | 221           | 181         |
  | anvil     | 196           | 127         |
  | workbench | 340           | 248         |
  | tub       | 153           | 99          |

  These are the pieces' own widths. Each image adds 6 px of room on every side, so the files and the
  pieces data are 12 px wider, and the page's gap between images becomes 1rem (16 px + 2 × 6 px keeps
  the 28 px between pieces of the approved sheets). The container-query steps are recomputed in task
  2.2 from the pieces data, not from this table.

- The script writes `src/app/layout/forge-scene/forge-scene.pieces.ts`. For each piece it records:
  - both widths and their heights;
  - the anchors of its overlays, as percentages of the image: the forge's fire and the
    coal-pile embers' origin, the anvil's hot bar, and the tub's water surface for the steam.

  The template takes `width`, `height`, `srcset` and the overlay positions from this file. This is
  the pattern of `forge-intro.frames.ts`.
- **Budget:** at most 150 KB for one theme's 2× set. The script reports each set's weight and fails
  over budget, like `render.py`. A visitor downloads one theme at one density.

### 5. Theme switching with two lazy images per piece

- Each piece holds two `<img loading="lazy" decoding="async" alt="">` elements, one per theme.
- Which one shows is a token pair set in the theme mixins in `styles.scss`:
  `--scene-dark-display: block | none` and its light counterpart. The image follows both the system
  preference and `data-theme`, with or without JavaScript.
- A lazy image that is not rendered (`display: none`) is not fetched. So only the active theme's
  images load, and a theme switch fetches the other set when it is needed.
- Alternatives considered:
  - `<picture>` with `prefers-color-scheme`: rejected, because it ignores the theme toggle;
  - CSS `background-image` from a token: rejected, because it has no lazy loading, no reserved size
    and no density choice through `srcset`.

### 6. Overlays drawn by the page

- The glow and the steam become small absolutely positioned overlays inside each piece's box,
  placed at the anchors from the pieces data and sized in percentages of the box, so they scale
  with the piece: the glow is a radial gradient over the fire, the lit coal and the hot bar, and the
  steam over the tub stays an SVG drawing. No flame is drawn: the rendered fire already has its
  flames.
- The embers stay as they are. Their CSS and its motion rules (`html.js`, reduced motion, paused,
  `.resting`) are kept unchanged.
- The `--scene-*` fill tokens that only the SVG drawing used are removed. `--scene-floor`,
  `--scene-edge` (the floor's top line) and `--scene-steam` stay, and `--scene-glow` and
  `--scene-shadow` are added.

### 7. Hydration keeps the prerendered page (PF-23)

- Measured on the live site and locally: loading the home page shifts it (CLS 0.4 to 1.0), and the
  footer's lazy images are requested about 145 ms after load, before any scroll.
- Cause: `App`'s template holds an i18n text (the "opens in a new tab" note). Without hydration's
  i18n support, the prerender marks `<app-root ngskiphydration>` and writes no hydration data
  (`__nghData__` is empty). In the browser Angular then discards the prerendered DOM and renders
  the app again; `<main>` stays empty until the lazy route arrives, so the footer rises into view
  and its lazy images load.
- Decision: `provideClientHydration(withNoIncrementalHydration(), withI18nSupport())`. The page
  hydrates in place: nothing in `<main>` is removed on start, CLS falls to about 0 (a small shift
  from the web font remains), and no scene image is requested before the footer comes near. The
  Content-Security-Policy check still passes: hydration adds no inline script.
- A postbuild check, `scripts/check-hydration.mjs`, fails the build when a prerendered page carries
  `ngskiphydration`, or `<app-root>` has no hydration data. A unit test cannot see this: it only
  shows in the prerendered output.
- Rejected: dropping the i18n text from `App` (any later i18n text in a hydrated component would
  bring the problem back), and loading the home route eagerly (it hides the cause and grows the
  first bundle).

## Risks / Trade-offs

- **A browser fetches the hidden theme's images anyway** → Check the network panel in the browser
  pass. If a browser does fetch them, the cost is one more set within the budget; nothing breaks
  visually.
- **The light-theme lighting looks off on Ash** → The owner reviews the light sheet before the full
  render, and the lighting is tuned there.
- **The anvil depends on a model outside the repository** → It is passed by path as for the intro.
  The rendered images are committed, so the site never needs it.
- **Sharpness at fractional zoom** → 1× and 2× through `srcset` with `sizes` equal to each piece's
  width; a higher density uses the 2× image.
- **Footer CLS** → Every `<img>` carries `width` and `height` from the pieces data, so its box is
  reserved before load.

## Migration Plan

No data or URL changes. Deploying replaces the footer drawing on every page; rollback is reverting
the merge.

## Open Questions

- The exact heights and anchors, fixed by the render and written to the pieces data.
