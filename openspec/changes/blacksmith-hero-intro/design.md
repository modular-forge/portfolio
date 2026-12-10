# Design

## Context

- See proposal.md for why. The home page today: `Home` renders the hero (eyebrow, `h1` built from
  two `$localize` texts split into words that rise with `text-rise`, paragraph, portrait with
  `fetchpriority="high"`), then the sections. The portrait is the page's largest image.
- Constraints: static prerender, the CSP in `scripts/csp.mjs` (same-origin images and scripts, no
  inline script), Baseline Widely available, WCAG 2.2 AA, and the motion rules of `visual-theme`:
  `html.js`, `prefers-reduced-motion` and `html[data-motion='paused']` with `--motion-play-state`.
- The owner produces the scene's sources with external tools: a blacksmith generated in T-pose,
  rigged and animated (Meshy or similar), and separate props (anvil, hammer, bar, tongs, forge), as
  GLB or FBX. Blender is installed locally by the owner.

## Goals / Non-Goals

**Goals:**

- A cinematic first screen whose cost stays bounded: one prerendered image for the first paint, the
  rest loaded later and within a fixed budget.
- The intro never blocks the content: without motion it is one screen, and the header links jump
  past it.
- The render is repeatable from the repository: same sources and script, same frames.

**Non-Goals:**

- Interactivity inside the scene (hover, drag, camera control).
- A theme-specific render: the intro is always the dark forge.

## Decisions

### 1. Rendered frames played by scroll, not real-time 3D

The scene is rendered once to a sequence of still images, and the scroll position picks the image.
Alternative: Three.js with a GLB in the page. Rejected: it adds a large dependency, needs WebGL, and
light, fire and sparks of render quality cost far more in the browser. Frames trade weight for
quality and zero runtime dependency.

### 2. Blender, run headless by a script in the repository

`scripts/forge-intro/render.py`, run with `blender -b -P`, imports the sources, builds the forge
lighting (warm key from the fire, glowing bar as an emissive material, sparks as particles on each
impact), places the cameras and renders both framings. It also writes the frame count and the three
impact frames to `src/app/home/forge-intro/forge-intro.frames.ts`, so code and render cannot drift.
Sources stay outside the repository (path given as an argument) unless their licence allows
redistribution; the rendered frames are committed under `public/forge-intro/`.
Alternative: render in headless Chrome with Three.js. Rejected for lighting quality.

### 3. Two framings, one budget

- Wide (landscape) frames for screens wider than tall, tall (portrait) frames for phones, each a
  camera of its own so the blacksmith fills the screen in both; chosen with `matchMedia` on the
  aspect ratio, and the prerendered first frame uses `<picture>` with the same media query.
- About 72 frames per framing: the scene starts at rest with the hammer on the anvil, strikes three
  times and comes back to rest, so the first and last frames are the same still pose.
- WebP; budget: at most 3 MB for the wide set (about 1280 px wide) and 2 MB for the tall set (about
  540 px wide). Dark, matte frames compress well; the render script reports the totals and the
  check fails over budget.

### 4. A sticky stage inside a tall section, driven by a small player

- The intro is a `<section>` whose height is several viewports (`svh`) only under `html.js`, no
  reduced motion and no pause; inside it a `position: sticky` stage of one viewport holds the
  frame. Sticky is Widely available and does not hijack scrolling.
- The stage shows a prerendered `<img>` of frame 0 (`fetchpriority="high"`, `alt=""`,
  `aria-hidden`), which is the still frame and the first paint. With motion allowed, after the first
  paint, a `<canvas>` over it draws the frame for the current scroll progress (computed from the
  section's bounding box in a `requestAnimationFrame` callback, drawing only when the index
  changes). Frames load in order of distance from the current one; a missing frame falls back to
  the nearest loaded one.
- Alternative: CSS scroll-driven animations (`animation-timeline: scroll()`). Rejected as the
  driver: not Baseline Widely available, and it cannot swap images.
- The player is browser-only work in `afterNextRender`; it stops on `visibilitychange` and when
  `html[data-motion]` becomes `paused` (the section then drops to one screen and shows the still
  frame).

### 5. The heading in three phrases

- The headline becomes three `$localize` texts (phrase 1, phrase 2, emphasised phrase 3); the
  English and Spanish wording is unchanged. The two current units are replaced, so the Spanish
  translation is rewritten for the new units.
- The `h1` holds the three phrases in order as one sentence, always in the DOM. The player sets
  `data-blow` (0 to 3) on the intro from the impact frames; CSS shows phrases up to that number.
  Without the player (no script, reduced motion, paused) all three are visible.
- Text sits over a dark scrim at the bottom of the stage, in Pale Lemon with the emphasis in Peach
  Red, so contrast holds over the fire in both themes (the stage is always dark).

### 6. Hero after the intro

The hero keeps the eyebrow, paragraph and photo in today's layout. The photo is no longer the first
image: it loses `fetchpriority="high"` and loads lazily.

## Risks / Trade-offs

- **Page weight** → Fixed budget per framing, frames loaded after the first paint and only the set
  for the current framing; the still mode loads one image.
- **Memory on phones from decoded frames** → Frames stay as `HTMLImageElement`s decoded on demand,
  not `ImageBitmap`s held for all frames; the tall set is small.
- **Scroll feel** → Sticky positioning, no scroll interception; the header and the hero's links jump
  past the intro.
- **Generated character quality (deformed shoulders or elbows, off-style look)** → The owner reviews
  the rigged model before rendering; a still review frame is checked against the palette before the
  full sequence.
- **Licences of generated or bought assets** → Each source's terms are checked for commercial use
  and redistribution before its renders are committed; sources stay out of the repository otherwise.
- **Contrast over the fire** → Scrim plus fixed text colours, verified on the brightest impact
  frames.

## Migration Plan

No data or URL changes. Deploying the change replaces the hero; rollback is reverting the merge.

## Open Questions

- Exact frame count, sizes and per-set weight, fixed after the first render within the budget.
- Whether the sources are committed, decided by their licences.
