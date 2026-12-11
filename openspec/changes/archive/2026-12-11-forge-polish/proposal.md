# Proposal

## Why

After the forge redesign (PF-22, PF-24) the owner reviewed the site and asked for five corrections.
The footer should lead with the pieces that matter most, the header should stay in reach, and the
home intro should use medium and large screens better. The intro should also reach its first hammer
blow sooner, and show the forge's sparks while it plays.

## What Changes

- **Footer scene order:** the pieces go in this order: workbench, forge, anvil, then the coal, the
  quench tub and the tool cabinet. As the footer narrows, the last pieces leave first (the cabinet,
  then the tub, then the coal), so phones show the workbench, the forge and the anvil, scaled down
  together to fit. The pieces are rendered again for their new places, so their lighting follows
  the row: the fire lights the workbench beside it, and the cabinet at the far end is darker.
- **Sticky header:** the header stays at the top of the screen while the page scrolls. At the top
  of the page it looks as it does today. Once the page has scrolled it turns into a rounded bar
  with a subtle gradient, with a short transition, so it does not stand out over the content. Over
  the dark intro the bar is dark in both themes. Section links and keyboard focus never land under it. Without scripts
  the header scrolls away as today.
- **Intro framing:** on tablets and desktops the scene is shown larger. Part of the frame's empty
  dark sky is cropped, the space phones need for the heading, so less empty stage is left above
  it. Every phrase still sits beside the scene. Phones keep today's framing.
- **Shorter run-up:** the hammer's first rise takes a short part of the scroll, so the first blow,
  and the first phrase, land much sooner after the visitor starts scrolling. The still frame, the
  three blows and the rest pose stay as they are.
- **Sparks during the intro:** sparks rise in the side margins of the intro's stage while it plays,
  like the margin sparks of the rest of the page. They follow the same rules: never with reduced
  motion, paused or a hidden page.
- Out of scope:
  - re-rendering the intro's frames;
  - the header's content and controls;
  - the motion and theme toggles' behaviour;
  - any change to the Content-Security-Policy;
  - new dependencies (none needed: CSS and a scroll listener cover the header).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-shell`: "Forge scene in the footer" lists the pieces in the new order, and "Forge scene fits
  the screen" gets that order and the pieces that remain on narrow screens. A new requirement covers
  the sticky header and its scrolled look.
- `forge-intro`: "Scroll plays the strike" bounds how soon the first blow lands. A new requirement
  covers the larger framing on tablets and desktops.
- `visual-theme`: "Ambient sparks" also covers the intro's stage.

## Impact

- Code:
  - `src/app/layout/forge-scene/` (order, steps, shrinking);
  - `src/app/layout/site-header/` and `src/styles.scss` (sticky header, scrolled look, scroll
    padding);
  - `src/app/home/forge-intro/` (framing, run-up mapping in the player, sparks in the stage).
- Render tooling: `scripts/forge-intro/footer.py` changes only the pieces' order; the pieces and
  `forge-scene.pieces.ts` are rendered again, relit for their new places.
- Assets: the same footer images, relit; the intro frames are unchanged.
- Performance: no new requests. The header's state is one passive scroll listener, and its
  transition animates only opacity and transform.
