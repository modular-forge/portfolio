## 1. Footer order

- [x] 1.1 In `forge-scene.pieces.spec.ts` first, expect the new order (workbench, forge, anvil, coal,
      tub, cabinet) and the steps of design.md §1 (hide lists `cabinet`, `tub`, `coal`; the
      workbench, forge and anvil remain). Then change `ORDER` in `scripts/forge-intro/footer.py`
      and render the pieces and `forge-scene.pieces.ts` again with the script; the owner reviews
      the relit images. Done when the order tests pass.
- [x] 1.2 In `forge-scene.scss`:
      - set the new container-query steps;
      - replace the 46 % cap with the three remaining pieces shrinking in proportion (design.md
        §1);
      - update the header comment.

      Done when the pieces spec and `npm run lint:styles` pass, and the footer shows the three
      pieces whole at 320 px and all six at 1440 px in the browser.

## 2. Sticky header

- [x] 2.1 Update `site-header.spec.ts` first:
      - the host gets `.scrolled` once the page has scrolled, and loses it back at the top; it
        starts scrolled on a page opened scrolled, and stops listening once destroyed;
      - nothing is listened to during prerender (`afterNextRender`);
      - the router's anchor offset is the header's height plus the space.

      Then implement it in `SiteHeader` (design.md §2). Done when the spec passes.
- [x] 2.2 Styles:
      - in `site-header.scss` and `styles.scss`: sticky only with `html.js`, the scrolled bar's
        layer and its transition (none under reduced motion), the new bar tokens in both theme
        mixins, `--header-height` and `scroll-padding-block-start`;
      - in `forge-intro.scss`: the tall heading's padding.

      Done when lint passes and, in the browser, the bar keeps 4.5:1 contrast over the intro in
      both themes, a section link lands below the header and the header scrolls away without
      JavaScript.
- [x] 2.3 Owner's review: the bar is dark over the intro in both themes. First, in
      `site-header.spec.ts`: the host gets `.on-dark` while a `data-dark-backdrop` element is under
      the bar's middle line, loses it once that element has scrolled past, follows it after a resize
      or a navigation that keeps the scroll position, and never gets it at the top. Then mark the intro's section, set `onDark` in `SiteHeader` and add the dark roles to
      `app-site-header.on-dark` (design.md §2). Done when the spec passes and, in the light theme,
      the bar and the phone menu are dark over the intro and light past it.

## 3. Intro

- [x] 3.1 Update `forge-intro.player.spec.ts` first:
      - `frameAt` plays frames 0 to the first impact over the first 8 % of the progress, then the
        rest linearly;
      - the first and last frames and the impacts are reached at the expected progress.

      Then change the mapping in `forge-intro.player.ts` (design.md §4). Done when the spec passes
      and, at 1440 × 900, the first phrase appears before 450 px of scroll.
- [x] 3.2 Frame the scene larger on tablets and desktops (design.md §3):
      - the frame's box for the `img`, the `canvas` and the edge fade;
      - the zoom tokens.

      Tune the zoom with the blacksmith pass's script at the six sizes of design.md §3, so no phrase
      covers the scene, and show the owner screenshots before keeping the values. Done when the
      owner approves them and phones (390 × 844) are unchanged.
- [x] 3.3 Update `forge-intro.spec.ts` first: the stage holds two bands of decorative sparks
      (`aria-hidden`, deterministic, none focusable), and the host rests while the page is hidden.
      Then add them to the template and styles (design.md §5). Done when the spec passes and, in
      the browser, the sparks run during the intro and stop under reduced motion and paused
      animations.

## 4. Integration

- [ ] 4.1 Run `npm start` and go through `/en/` and `/es/`:
      - both themes, at 320, 390, 768, 1024, 1440 and 1920 px;
      - the footer's order and steps;
      - the header's two looks, its contrast over the intro and its transition, a section link from
        the top and from a project page, and keyboard focus;
      - the intro's framing, how soon the first blow lands, the sparks;
      - reduced motion, paused animations and JavaScript off;
      - no layout shift on load, no horizontal scroll, no CSP error.

      Fix what fails in the group that owns it.
- [ ] 4.2 Run `npm run check`, `npm run test:ci` and `npm run build`. All three must pass.

## Workflow follow-up

- PR, then `/opsx:archive forge-polish` after the merge; close PF-26 with the PR as evidence.
