# Tasks

## 1. Render

- [x] 1.1 Add the tool cabinet and the coal pile to `scripts/forge-intro/props.py` in the intro's
      low-poly style (design.md §2), and write `scripts/forge-intro/footer.py`:
      - it builds the six pieces and imports the anvil from `--anvil <path>`;
      - it uses an orthographic camera with the same tilt for every piece, in Cycles (the floor
        and its contact shadows moved to the page, design.md §2);
      - it has the two lightings of design.md §3;
      - `--sheet` renders one review sheet per theme with the six pieces in a row.

      Done when the owner approves both sheets.

- [x] 1.2 Render every piece in both themes at 1× and 2× its rendered width into
      `public/forge-scene/<theme>/`, and write `src/app/layout/forge-scene/forge-scene.pieces.ts`
      (sizes and overlay anchors, design.md §4). Done when the script reports each theme's 2× set
      within the 150 KB budget and fails when a set goes over it.

## 2. Footer scene

- [x] 2.1 Update `forge-scene.spec.ts` first:
      - each piece, in order, holds two decorative images, one per theme, each with `alt=""`, lazy
        loading, `width` and `height` from the pieces data, and a 1×/2× `srcset`;
      - the scene holds no SVG drawing of the pieces, and nothing focusable;
      - the embers and the resting rule are unchanged.

      Then replace the inline SVGs in `forge-scene.html` with the images and the glow and steam
      overlays at their anchors (design.md §6). Done when the spec passes.

- [x] 2.2 In `forge-scene.scss` and `styles.scss`:
      - show each theme's image through the `--scene-dark-display` and `--scene-light-display`
        tokens in the theme mixins (design.md §5);
      - size each piece from the pieces data and recompute the container-query steps from the new
        row width, keeping their order (workbench, then cabinet and tub, then coal);
      - remove the `--scene-*` tokens the drawing used, keeping floor, edge and steam;
      - keep the overlays' motion rules.

      Done when `npm run lint:styles` passes and the footer looks right in both themes in the
      browser.

- [x] 2.3 Keep the prerendered page while the app starts (design.md §7, PF-23):
      - first, `scripts/check-hydration.mjs` as a postbuild check, failing on the current build
        (every prerendered page skipped hydration);
      - then `withI18nSupport()` in `provideClientHydration`, so the check passes;
      - measure in the browser: no shift on start, nothing removed from `<main>`, no scene image
        requested before scrolling, no console error, the theme toggle and the language links
        working after hydration.

## 3. Integration

- [x] 3.1 Run `npm start` and go through `/en/` and `/es/`:
      - both themes, switched with the toggle and by the system preference, at 320, 768 and
        1440 px;
      - the pieces leave as the footer narrows, and the forge and the anvil stay whole at 320 px;
      - no scene image is requested before the footer comes near, and only the active theme's set
        loads;
      - the footer's text does not move when the images arrive, and there is no horizontal scroll
        and no CSP error;
      - reduced motion, animations paused and JavaScript off keep the scene still;
      - the footer text keeps its contrast.

      Fix what fails in the group that owns it.

- [x] 3.2 Run `npm run check`, `npm run test:ci` and `npm run build`. All three must pass.

## Workflow follow-up

- PR, then `/opsx:archive footer-forge-render` after the merge; close PF-24 with the PR as
  evidence.
