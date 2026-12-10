# Design

## Context

- **Footer scene.** `ForgeScene` lays the pieces out in the order of the generated
  `forge-scene.pieces.ts`, whose order comes from `ORDER` in `scripts/forge-intro/footer.py`.
  Container queries hide the workbench below 72.5rem, the cabinet and the tub below 55rem, and the
  coal below 38.5rem. The forge and the anvil shrink, each capped at 46 % of the row.
  `forge-scene.pieces.spec.ts` checks every step against the rendered widths.
- **Header.** `SiteHeader` is in the normal flow and scrolls away. Its height is
  `--target-size` plus twice `--header-block` (about 80 px on a phone, 102 px on a desktop). Below
  64rem, with scripts, the section links open as a panel under it.
- **Section links.** They scroll through the router (`withInMemoryScrolling`, anchor scrolling).
  Angular's `ViewportScroller.scrollToElement` calls `window.scrollTo` with the element's position
  minus `setOffset()`, so CSS `scroll-padding` does not move it.
- **Intro framing.** The intro draws the frame with `object-fit: contain`, anchored to the bottom:
  centred in the tall framing, to the right in the wide one. The frame keeps its empty dark sky,
  where the tall framing puts the heading.
  - On a 1024 × 768 screen the frame is 576 px high, with 192 px of stage above it, plus its own
    sky.
  - On a 1440 × 900 screen there are 90 px of stage above the frame.
  - On a 768 × 1024 screen the tall frame leaves bands at the sides and keeps a sky of about a third
    of the screen, while the heading uses about 130 px of it.
- **Run-up.** The player maps scroll progress linearly to the 72 frames (`frameAt`). The first
  impact is frame 16, so the first blow lands at 22 % of the intro's scroll. The intro scrolls 400
  svh, of which 300 svh play the scene: on a 900 px high screen that is about 610 px after the
  header has gone, about 710 px from the top.
- **Sparks.** The margin sparks (`AmbientSparks`) are one layer over the whole page, under its
  content. They are placed along the page's height and gather toward its end. The intro paints an
  opaque Soot background over them, and they scroll past while its stage is pinned. The footer
  embers already reuse the global `.spark` styles inside their own component.

## Goals / Non-Goals

**Goals:**

- Each correction stays within its component. Shared rules stay in the existing tokens and global
  styles.
- No layout shift: the header keeps its height in both states, and the footer and the intro keep
  their reserved boxes.

**Non-Goals:**

- Hiding the header on scroll-down and showing it on scroll-up.
- A scroll-driven CSS animation for the header's look (`animation-timeline` is only Baseline
  Newly available).

## Decisions

### 1. Footer order and steps

- `ORDER` in `footer.py` becomes workbench, forge, anvil, coal, tub, cabinet. The pieces and their
  data are rendered again with the script, the same way they were made. The sizes and anchors stay
  the same, but each piece's lighting follows its new place in the row: the fire now lights the
  workbench beside it, and the cabinet at the far end is darker. The owner approved the new
  images over keeping the old ones, so the script still reproduces exactly what ships.
- The steps come from the rendered widths: 1 rem gaps, and gutters of 3 rem at most on each side.

  | Container width | Hidden | Shown |
  | --- | --- | --- |
  | ≤ 72.5rem (1160 px) | cabinet | workbench, forge, anvil, coal, tub (1015 px) |
  | ≤ 63.5rem (1016 px) | tub | workbench, forge, anvil, coal (888 px) |
  | ≤ 55.5rem (888 px) | coal | workbench, forge, anvil (720 px) |

- Below the last step the three pieces shrink together, in proportion to their widths:
  `flex: 0 1 var(--piece-width)` and `min-inline-size: 0`. This replaces the 46 % cap. At 320 px
  the row holds 248 px of pieces: the workbench is about 109 px wide, the forge 81 px and the anvil
  58 px.
- The breakpoint test in `forge-scene.pieces.spec.ts` changes to the new hide lists and to the
  three pieces that remain.

### 2. Sticky header with a scrolled look

- With scripts (`html.js`), the header's host is `position: sticky` at the top, above the page's
  content (`z-index`). Without scripts it stays in the flow, as today. The scrolled look carries
  the contrast over the dark intro, so a header that sticks without it would be unreadable in the
  light theme.
- **The scrolled state.** `SiteHeader` sets `scrolled` while `window.scrollY` is above 0, and
  the host gets `.scrolled`. A passive `scroll` listener, started in `afterNextRender` (browser only,
  so hydration is unaffected), updates it; the signal changes only when the page leaves or reaches
  the top.
  - This is the fallback the browser guidance gives for scroll-linked looks. It works everywhere and
    needs no extra element. An `IntersectionObserver` on a sentinel at the top of the page would do
    the same, but it adds a node to the shell only for this.
  - The rejected alternatives: scroll-state container queries are Limited availability, and
    scroll-driven animations are Newly available. Neither may carry a state that readability
    depends on.
- **The scrolled look.** A `::before` layer behind the header's content:
  - rounded (pill radius), inset by `--space-2` from the header's edges;
  - a vertical gradient of the theme's surface colours, almost opaque, with a hairline border and
    a soft shadow;
  - it fades and scales in, animating only `opacity` and `transform`, so nothing moves and no
    scroll anchoring fights it;
  - under `prefers-reduced-motion: reduce` it has no transition;
  - its colours are new tokens in both theme mixins, chosen so the header's text and controls keep
    4.5:1 over the bar, measured in the browser.
- **Over the intro.** The intro's stage is dark in both themes, so a light bar over it stood out in
  the light theme. While a part of the page marked `data-dark-backdrop` (today only the intro's
  section) is under the bar's middle line, the same scroll listener sets `onDark`, and the host
  gets `.on-dark`. A global rule in `styles.scss` gives that host the dark theme's roles
  (`dark-roles`, `color-scheme: dark`), so the bar, its text, its controls and the phone menu
  panel look as in the dark theme. The bar is light again once the intro has scrolled past it.
  - The check also runs on `resize` and, after each navigation, on the next frame: the intro can
    move under the bar without a scroll (its height changes with the screen, and going back to the
    home page can keep the same scroll position).
  - The check reads two boxes per event, and no style is written in between.
  - **Rejected:** a separate dark set of bar tokens. The text and controls would need their own
    overrides too, while the dark roles already carry them.
- **What stays visible.**
  - `html` gets `scroll-padding-block-start` equal to the header's height plus `--space-3`, so focus
    moved by the keyboard and the browser's own anchor jumps clear the header (WCAG 2.4.11).
  - The router's anchor scrolling ignores scroll padding, so `ViewportScroller.setOffset` returns
    the header's current height plus the same space. It is set once in the browser, from the
    header's box.
- **The intro under the header.** The pinned stage stays at the top of the screen, under the bar.
  The heading's top padding in the tall framing grows by the header's height (a `--header-height`
  token), so the first phrase never sits under the bar. In the wide framing the heading is
  centred and stays clear.

### 3. Intro framing on tablets and desktops

- The frame is drawn larger than `contain` where that only crops its empty sky: its box is sized in
  container units of `.scene`, which is already a size container.
  - **Wide framing:** width
    `min(max(100cqw, 100cqh × r), Z_wide × min(100cqw, 100cqh × r))`, anchored right and bottom.
    It fills the stage's height, cropping the frame's empty left side and sky, with the zoom capped
    at `Z_wide`.
  - **Tall framing:** width `min(100cqw, Z_tall × 100cqh × r)`, anchored centre and bottom. On a
    portrait tablet it grows into the side bands and crops the sky. On a phone, where `contain`
    already fills the width, nothing changes.
- The `img` and the player's `canvas` use the same box (the canvas keeps the frame's pixel size,
  and CSS scales it). The edge-fade overlay follows the same box.
- `Z_wide`, `Z_tall` and, if needed, `--intro-heading-share` are tokens, tuned in the browser so
  that every phrase stays beside the scene on its brightest frame. The check is the blacksmith
  pass's script, at 768 × 1024, 1024 × 768, 1280 × 800, 1440 × 900, 1920 × 1080 and 2560 × 1080.
  The owner approves screenshots before the values are kept.
- **Tuned values:** `--intro-zoom-wide: 1.08` and `--intro-zoom-tall: 1.12`, the largest that keep
  every phrase off the scene on every frame checked (the brightest pixel behind the heading stays
  stage dark, about 16:1 against the heading), in both locales, at the six sizes above and at
  1280 × 720, 1366 × 768, 1536 × 864, 1600 × 900, 1180 × 820, 820 × 1180, 1112 × 834 and
  834 × 1112. At 1.10 wide the heading touches the end pose at 1280 and 1440 px; at 1.15 to 1.2 it
  covers the scene (2.9 to 4.3:1).
  - Empty stage above the frame: 192 to 146 px at 1024 × 768, 80 to 22 px at 1280 × 800, 90 to
    25 px at 1440 × 900. At 1920 × 1080 the frame already fills the screen and nothing changes.
    Phones are unchanged.
  - The heading, not the space above, caps the zoom. A larger gain needs a tighter wide render or a
    narrower heading; the owner approved these values as they are.
- **Rejected:** re-rendering a tighter wide framing in Blender. It means 72 more frames per
  framing to render and ship, for a gain the CSS zoom gets with the existing frames. It stays the
  fallback if the zoomed frames look soft (risks).

### 4. Shorter run-up

- `frameAt` gets a piecewise mapping:
  - the first `RUN_UP_SHARE` of the progress plays frames 0 to the first impact;
  - the rest plays the first impact to the last frame, linearly.
- With `RUN_UP_SHARE = 0.08` on a 900 px high screen, the first blow lands about 215 px after the
  stage pins, about 320 px from the top of the page. The later blows keep their spacing relative to
  each other, slightly wider.
- Frame 0 stays the still and LCP image, so the first paint does not change.
- **Rejected:** starting from a raised-arm frame. It would change the still frame and the end
  pose, which must match it.

### 5. Sparks in the intro's stage

- `ForgeIntro` renders its own sparks inside the pinned stage:
  - two side bands, the same width rule as the margin bands, so none sits behind the heading;
  - 10 sparks per band, from `sparkStyle` with offsets distinct from the margin and footer sparks
    (46 on, after the embers' 32 to 45), spread evenly over the stage's height;
  - the dark theme's spark colours and glow in both themes, since the stage is dark in both: the
    light theme's sparks are tuned for Ash and look faint on Soot.
- The band rules (width, sides, when they show) move from `AmbientSparks` into a global
  `.spark-band` class beside `.spark`, used by both layers, so the clearance before the text is
  written once.
- They use the global `.spark` rules: they animate only under `html.js` and without reduced
  motion, they stop with `data-motion="paused"`, and they rest while the page is hidden (`.resting`
  on the intro's host, `injectPageHidden`). They are `aria-hidden` and ignore the pointer.
- **Rejected:** raising the margin-sparks layer above the intro's background. Those sparks are
  placed along the whole page, so they would scroll past the pinned scene, and few of them sit in
  the intro's stretch.

## Risks / Trade-offs

- **The zoomed frames look soft on large screens**, since 1280 × 720 frames are drawn wider than
  1280 px. → Keep `Z_wide` modest and check at 1920 and 2560 px. If they are soft, re-render a
  tighter wide framing (decision 3).
- **The sticky header covers the intro's first phrase on short wide screens.** → The heading is
  centred in the stage; the browser pass checks 1024 × 768 and 1280 × 720.
- **Three pieces at 320 px are small**: the anvil is about 58 px wide. → The owner chose these
  three. The browser pass shows them whole at 320 px.
- **A header offset that goes stale** after the header changes height (font load, resize). →
  `setOffset` takes a function that reads the header's box at each jump.

## Migration Plan

No data or URL changes. Rollback is reverting the merge.
