# Proposal

## Why

The home page now opens with a rendered, low-poly 3D forge (`blacksmith-hero-intro`), while every
page still ends with the footer's flat inline-SVG drawing of a forge. The two scenes show the same
workshop in two different styles. Rendering the footer pieces with the intro's models, lighting
and palette makes the site start and end in one forge.

## What Changes

- The footer scene's six pieces become rendered images in the intro's style:
  - the tool cabinet;
  - the coal pile;
  - the forge;
  - the anvil;
  - the workbench with the things made here;
  - the quench tub.

  Each piece is one transparent WebP, in place of its inline SVG.
- Every piece is rendered twice: lit for the dark theme and lit for the light theme. The page shows
  the one for the active theme, by system preference or by the theme toggle, and loads only that
  one.
- The layout stays as it is: the pieces keep their order and container-query steps, and
  leave as the footer narrows until the forge and the anvil remain.
- The glow, steam and embers stay as overlays drawn by the page (the rendered fire has its own
  flames), still under reduced motion, the motion toggle and a hidden page, as today.
- The images load lazily, with their space reserved, within a weight budget fixed in the design.
- Pages keep their prerendered content while the app starts (PF-23). Today the shell's i18n text
  makes Angular skip hydration, render every page again on start and empty `<main>` for a moment:
  the page shifts (CLS 0.4 to 1.0) and the footer, briefly in view, requests its images at once.
  Hydration gets its i18n support, and the build fails on a prerendered page that would not
  hydrate.
- New procedural props for the render scripts: the tool cabinet and the coal pile, which the intro
  scene does not have.
- Out of scope:
  - the footer's text, links and bar;
  - the margin sparks;
  - the home intro itself;
  - any change to the Content-Security-Policy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-shell`: "Forge scene in the footer" now describes the scene as rendered pieces in the home
  intro's style, shown in a version for each theme. A new requirement covers how the scene loads:
  lazily, with reserved space, within the budget, and only the active theme's images. Another new
  requirement keeps every page's prerendered content in place while the app starts.

## Impact

- Code: `src/app/layout/forge-scene/`, which today holds an inline SVG for each piece plus its
  styles and spec. Theme tokens in `src/styles.scss`. Hydration options in `src/app/app.config.ts`.
- Build: a new postbuild check, `scripts/check-hydration.mjs`, next to `check-csp.mjs`.
- Render tooling:
  - `scripts/forge-intro/props.py` gains the cabinet and the coal pile;
  - a new `scripts/forge-intro/footer.py`, run with Blender, renders the pieces. It reuses `props.py`
    and the intro's anvil model, passed by path.
- Assets: two widths of each piece in each theme under `public/forge-scene/` (WebP, committed). The
  weight of every page grows by one theme's set, loaded only when the footer comes near.
- Dependencies: no new npm package. Blender stays a local tool of the owner, as for the intro.
- Content-Security-Policy: unchanged; the images are same-origin.
