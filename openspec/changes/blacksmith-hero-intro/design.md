# Design

## Context

- See proposal.md for why. The home page today: `Home` renders the hero (eyebrow, `h1` built from
  two `$localize` texts split into words that rise with `text-rise`, paragraph, portrait with
  `fetchpriority="high"`), then the sections. The portrait is the page's largest image.
- Constraints: static prerender, the CSP in `scripts/csp.mjs` (same-origin images and scripts, no
  inline script), Baseline Widely available, WCAG 2.2 AA, and the motion rules of `visual-theme`:
  `html.js`, `prefers-reduced-motion` and `html[data-motion='paused']` with `--motion-play-state`.
- The owner produces two of the scene's sources with external tools: a static blacksmith model and
  an anvil model, as GLB, each generated from an image with an image-to-3D tool. The other props
  are modelled by the scripts (§2b). Blender is installed locally by the owner.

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
lighting (warm key from the fire, glowing bar as an emissive material, sparks as keyframed shards on
each impact), places the cameras and renders both framings. With the full render (task 2.2) it also
writes the frame count and the three impact frames to
`src/app/home/forge-intro/forge-intro.frames.ts`, so code and render cannot drift.
Sources stay outside the repository (path given as an argument) unless their licence allows
redistribution; the rendered frames are committed under `public/forge-intro/`.
Alternative: render in headless Chrome with Three.js. Rejected for lighting quality.

### 2a. Rig and pose by script, faceted shading

- The generated model arrives without a skeleton, and the free tools offer no strike clip. So
  `scripts/forge-intro/rig.py` builds the skeleton itself: a simple humanoid armature placed on
  joints measured on the model, two bones per hand for the fingers plus two for the thumb, and
  automatic (bone heat) weights. Poses are set in world space (aim a bone along a direction, turn it
  about an axis), and the fist closes before the arm is aimed.
- The hammer is parented to the right hand bone. Its handle passes through the centre of the closed
  fist, measured on the deformed mesh, so the grip holds in every pose.
- Alternative: an auto-rigging service with ready-made clips (Mixamo). Rejected: a stylised body
  with large gloves rigs poorly there, and a strike clip still needs editing.
- The model keeps flat shading (faceted, not smoothed), chosen by the owner to match the site's
  drawn style.

### 2b. The things made here, modelled in the script, kept for the footer

- The intro renders the blacksmith, the anvil, the forge, the quench tub and, behind the tub on the
  right, the workbench. There is no room around them (no walls). The stage is the site's dark
  background (Soot) in both themes. Each frame is rendered on a transparent background, then laid
  on Soot and saved without an alpha channel, so the scene blends into the stage with no edge.
  Alternative: frames with alpha over the stage. Rejected: the alpha channel made each set about six
  times heavier, over the budget in §3, for no visible difference on a stage of one colour.
- A floor under the scene catches the shadows and the fire's glow and fades to transparent towards
  its edges, so the figures stand on the ground without a visible floor plane. It is a neutral dark
  grey so it does not draw the eye.
- The workbench and the things on it, modelled in `props.py`, are also the pieces for the footer
  forge scene's redraw (a separate change, see tasks.md "Workflow follow-up"). The owner approved
  them on the first review stills.
- The workbench holds what the owner builds:
  - an ESP32 or Arduino board;
  - a web page on a monitor;
  - an app on a phone;
  - a game (a gamepad or handheld console);
  - a video player;
  - 3D prints with visible layers;
  - a faceted 3D model shown with its edges.
- They follow the footer workbench's drawings, in the site palette, with emissive screens.
- `props.py` builds them from simple low-poly shapes, not with the image-to-3D tool: they are small
  in the frame, and that tool blurs flat details such as pins, screen tiles and buttons and brings
  its own colours.
- The video player evokes a video site with a play button and a progress bar in the palette. It does
  not use any brand's logo.

### 3. Two framings, one budget

- Wide (landscape) frames for screens wider than tall, tall (portrait) frames for phones, each a
  camera of its own so the blacksmith fills the screen in both; chosen with `matchMedia` on the
  aspect ratio, and the prerendered first frame uses `<picture>` with the same media query.
- What each framing shows:
  - wide: the whole scene, with the blacksmith on the right and the left half left for the heading;
  - tall: only the blacksmith, the anvil and the forge, with the quench tub and the workbench hidden
    in that render.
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
  `data-blow` (0 to 3) on the intro from the impact frames; CSS shows phrases up to that number,
  hiding the others with opacity only, so assistive technology still reads the whole heading.
  Without the player (no script, reduced motion, paused) all three are visible.
- Where the player will start (`html.js`, motion allowed, not paused) the prerendered heading waits
  hidden from the first paint, so it never shows and then fades out when the player starts. The
  component ends the wait once it has started the player or found it cannot, even if starting
  fails. Accepted risk: if the application never runs in the browser at all, the heading stays
  hidden for sighted visitors (it is still in the accessibility tree).
- The stage is always dark (Soot), in both themes. The text sits where the frame is empty, so it
  never covers the scene:
  - in the wide framing, the left half, with the blacksmith on the right;
  - in the tall framing, the empty top of the frame above the blacksmith's head, with the frame
    anchored to the bottom of the screen. Below the anvil was the first idea, but only about a tenth
    of the tall frame is empty there, too little for the heading on a phone.
  - The whole frame is always shown (`object-fit: contain`, anchored to the bottom), never cropped:
    with `cover`, screens of another shape than the frame cut its empty part away and put the lit
    scene behind the heading (Peach Red fell to about 1.6:1 at 768 and 1440 px). The frames are
    rendered on Soot, so the stage around them is seamless; an overlay sized to the drawn frame,
    from each framing's proportions in the frame data, fades the lit floor into the stage at the
    sides.
- The text is Pale Lemon with the emphasis in Peach Red, which keeps contrast on Soot in both
  themes.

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
  and redistribution before its renders are committed (see Licences).
- **Contrast over the fire** → The text is placed off the scene on the dark stage, in fixed colours,
  and is verified on the brightest impact frames.

## Migration Plan

No data or URL changes. Deploying the change replaces the hero; rollback is reverting the merge.

## Licences

Checked on 2026-12-10; the record, with the sources checked, is in `public/forge-intro/README.md`
(not deployed).

- The character and reference images come from Nano Banana in Google Gemini / AI Studio. Google's
  Terms of Service say Google does not claim ownership of generated content and ask for no
  attribution; they forbid presenting generated content as made by a person.
- The blacksmith and anvil models come from Microsoft TRELLIS (its Hugging Face demo); the TRELLIS
  and TRELLIS.2 model weights are under the MIT License.
- No restriction was found that prevents commercial use or redistribution of the rendered frames,
  and no visible credit is required. The site makes no claim about who made the scene, so it adds
  no visitor-facing note about generative tools; the README states their origin.
- The sources could be committed, but they are not: they are large binaries that only the render
  needs, so the render takes their paths as arguments and only the rendered frames are committed.

## Open Questions

- Exact frame count, sizes and per-set weight, fixed after the first render within the budget.
