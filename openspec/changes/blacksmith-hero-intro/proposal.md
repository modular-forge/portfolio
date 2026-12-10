# Proposal

## Why

The forge redesign (PF-20) gave the site its workshop look, but the home page still opens like any
other portfolio: a heading next to a photo. The name modular-forge promises a forge, and the first
screen is the place to show it. A blacksmith striking the anvil, with the headline forged one phrase
per blow, turns the brand into the first thing a visitor experiences, while the content stays one
scroll away.

## What Changes

- A full-screen intro opens the home page in both languages: a blacksmith at the anvil, shown as a
  sequence of rendered frames that the visitor plays by scrolling, pinned while it plays.
- The page heading moves into the intro and is forged in three phrases, one per hammer blow:
  "I build mobile and full-stack apps" / "with Angular," / "from idea to store." (Spanish: the same
  three parts of "Desarrollo apps móviles y fullstack con Angular, de la idea a la tienda."). The
  last, hardest blow lands the emphasised words. The heading is still read as one sentence.
- After the intro, the hero keeps the eyebrow, the introduction paragraph and the photo; it no
  longer holds the heading.
- Without scripts, with reduced motion or with the animations paused, the intro is a still frame
  with the whole heading visible and nothing is pinned.
- The first frame is prerendered as the page's main image, so the intro does not delay the first
  paint or move the layout; the other frames load after it.
- The scene (character, anvil, hammer, glowing bar, forge light and sparks) is modelled and animated
  outside the repository and rendered with Blender by a script kept in the repository, so the frames
  can be rendered again.
- The headline's two translated texts become three, one per blow.

## Capabilities

### New Capabilities

- `forge-intro`: the home page's opening scene played by scroll: what it shows, how scroll drives
  it, how the heading lands on the blows, its still fallback and its loading.

### Modified Capabilities

- `home-page`: the page heading moves from the hero into the intro; the hero keeps the eyebrow,
  paragraph and photo, and its layout and loading requirements follow.
- `visual-theme`: the intro is decorative motion, so it follows the reduced-motion preference and
  the motion toggle.

## Impact

- Code: `src/app/home/` (heading, hero), a new intro component and its frame player, `$localize`
  texts for the three phrases and `src/locale/messages.es.xlf`.
- Assets: a frame sequence in two widths under `public/` (WebP), committed; the page weight grows by
  a budget fixed in `design.md`. Source models (GLB or FBX) are committed only if their licence
  allows redistribution.
- Tooling: Blender, installed locally by the owner, runs the render script; it is not a dependency
  of the site or of `package.json`. No new npm package: the frame player is plain TypeScript, since
  CSS scroll-driven animations are not Baseline Widely available.
- Content-Security-Policy: unchanged; frames are same-origin images.
- Licences: the character, its animation and the props come from generative tools or asset
  libraries; each must allow commercial use in a public repository before its renders are
  committed.

## Out of scope

- Redrawing the footer forge scene to match the character; it is reviewed once the character
  exists and done in a separate change if needed.
- Real-time 3D in the browser (Three.js or similar).
- The intro on any page other than the home page.
- Generating the character, its animation and the props: the owner does it with external tools.
- Changing the headline's wording.
