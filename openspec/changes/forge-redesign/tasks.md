# Tasks

## 1. Dark-first forge palette

- [x] 1.1 Update `theme-toggle.spec.ts` first:
      - with no stored choice, a system that prefers light starts light;
      - one that prefers dark, or reports nothing (`matchMedia` missing), starts dark;
      - a forced theme wins over the system scheme in both directions;
      - the toggle offers the other theme.

      Then make `ThemeToggle` read `(prefers-color-scheme: light)` with a dark fallback
      (design.md §1). `theme-init.js` does not change for the theme, so `theme-init.spec.ts`
      stays as it is. Verify both specs pass
- [x] 1.2 Replace the palette tokens and role mixins in `src/styles.scss` with the forge palette
      and the role table in design.md §2. Make dark the `:root` base, with light under
      `prefers-color-scheme: light` (unless `data-theme='dark'`) and `data-theme='light'`. Add
      `--color-eyebrow`. Replace the palette names in `project-gallery.scss`. Verify that
      `npm run lint:styles` passes and that no style still names `--color-indigo`.
      Check in a browser that both themes and both forced states render the approved colours
- [x] 1.3 Restyle the link underline, the bold marker and the focus ring to the `visual-theme`
      delta. Check the contrast pairs of the delta in a browser in both themes (link at rest, on
      hover and on focus; bold text; focus ring)

## 2. Big Shoulders Display

- [x] 2.1 Download the Big Shoulders Display Latin `woff2` (`wght` 700–900) and its `OFL.txt`
      into `public/fonts/big-shoulders-display/` as design.md §3 says. Add its `@font-face`, point
      `--font-display` at it with a condensed fallback stack, and update the table and source
      command in `public/fonts/README.md`. Verify that `npm run build` serves the file from the
      site's own origin and that the licence is published under `fonts/big-shoulders-display/` in
      both locales
- [ ] 2.2 Ask the user, then delete `public/fonts/fraunces/` and its `@font-face` rules. Replace
      the italic emphasis in the brand and the hero's closing words with the colour or underline
      emphasis (design.md §3), keeping the translation units' text and meaning. Verify that
      `npm run i18n:check` passes, that `home.spec.ts` still reads the heading as one sentence,
      and that the build no longer contains Fraunces files

## 3. Motion toggle

- [ ] 3.1 Write `motion-toggle.spec.ts` first:
      - its name is "Pause animations" or "Resume animations" by state, and the Spanish build gives
        "Pausar animaciones" or "Reanudar animaciones";
      - activating it sets or removes `data-motion='paused'` on the root element and
        `localStorage` `motion`;
      - blocked storage still switches it without an error.

      Extend `theme-init.spec.ts`: a stored `motion=paused` sets `data-motion` before render.
      Verify the specs fail
- [ ] 3.2 Implement `MotionToggle` (design.md §5) and place it after the theme toggle in
      `SectionNav`. Hide it without script and under reduced motion. Extend `public/theme-init.js`.
      Run `npm run extract-i18n` and translate the new units in `messages.es.xlf`. Update
      `site-header.spec.ts` / `section-nav.spec.ts` so that the header lists the motion toggle.
      Verify that the specs from 3.1, `npm run i18n:check` and the phone menu at 390 px show it

## 4. Ambient sparks

- [ ] 4.1 Write `ambient-sparks.spec.ts` first:
      - the layer is `aria-hidden` and has `pointer-events: none`;
      - it renders 16 sparks in each margin band, with the same positions on every render;
      - a `visibilitychange` to hidden pauses it and a change back resumes it.

      Verify the spec fails
- [ ] 4.2 Implement `AmbientSparks` in `app.html` with the parameters and gating in design.md §4
      (`html.js`, reduced motion, `data-motion='paused'`). Verify the spec passes. In a browser,
      check that sparks run only in the margins, are absent with reduced motion and without script,
      fade out when paused, and never sit behind text at 320, 768 and 1440 px

## 5. Forge scene

- [ ] 5.1 Write `forge-scene.spec.ts` first:
      - the scene is `aria-hidden`;
      - it contains no focusable element;
      - it draws the forge, coal, anvil, tool cabinet, quench tub and workbench.

      Update `site-footer.spec.ts`: the scene comes before the copyright and links, which keep
      working. Verify the specs fail
- [ ] 5.2 Implement `ForgeScene` (design.md §6) with the 14 rising embers and the warm glow, inside
      `SiteFooter`, both themes and the container-query recomposition. Verify the specs pass. In a
      browser, check 1440 (every piece), 768 (coal, forge, anvil) and 320 px (forge and anvil,
      whole, no horizontal scroll, footer links usable), plus still with reduced motion and when
      paused

## 6. Pages in the approved design

- [ ] 6.1 Restyle the header, hero, experience, education and contact sections to the approved
      design (design.md §7): display type scale, mono eyebrows, Hearth panels and the portrait
      frame. Verify the existing home and section specs pass, and compare in a browser with the
      approved canvas at 1440 and 390 px in both themes
- [ ] 6.2 Restyle the project cards and carousel controls (no behaviour change) and the detail
      page (status pill, gallery viewer, thumbnails, facts, pager). Verify the existing carousel,
      card, detail and gallery specs pass, and compare in a browser with the approved canvas at
      1440 and 390 px

## 7. Integration

- [ ] 7.1 Run `npm start` and go through `/en/` and `/es/` and a project page in both themes at
      320, 768 and 1440 px, with reduced motion, with animations paused and with JavaScript off.
      Check the forced themes against the system preference, the remembered pause across a
      language switch, that no page scrolls sideways, and that there are no CSP errors in the
      console. Fix what fails in the group that owns it
- [ ] 7.2 Run `npm run check`, `npm run test:ci` and `npm run build`. All three must pass

## Workflow follow-up

- Run the `code-reviewer` agent on each task, as CLAUDE.md "Commits and review" asks, and commit
  each task after the user's OK.
- Open the PR, merge it after the user approves, then archive the change with `/opsx:archive` and
  sync the `visual-theme` and `site-shell` specs.
