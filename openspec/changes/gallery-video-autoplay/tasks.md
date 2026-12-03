# Tasks

## 1. Policy

- [x] 1.1 Add `frame-src https://www.youtube-nocookie.com` to `scripts/csp.mjs` after `connect-src`
      and update the policy text in `CLAUDE.md` ("Hosting constraints") and `README.md` where they
      describe it. Verify `npm run build` passes `check-csp` and `npm start` sends the new header
      (`curl -sI http://localhost:4200/en/`)

## 2. Data

- [ ] 2.1 Change anvil's `cover` in `projects.data.ts` to the `-960` panel screenshot (960×600)
      with the 03-panel description. Change the video's description to "Play the anvil demo video
      (1:17)" / "Reproducir el vídeo de demostración de anvil (1:17)". Update
      `projects.data.spec.ts` first, so the check that every cover image exists under `public/`
      fails before the data change. Verify the data spec passes

## 3. Card cover link

- [x] 3.1 Update `project-card.spec.ts` first:
      - the cover is inside a link to `/projects/<slug>` with `tabindex="-1"` and
        `aria-hidden="true"`;
      - the card still has exactly one link to the detail page that is not hidden from assistive
        technology.

      Then wrap the cover in the link (design.md §5) and style it (no underline, focusless, keeps
      the cover ratio). Verify the card and home specs pass

## 4. Gallery: player, arrows, automatic change

- [ ] 4.1 Write specs first in `project-gallery.spec.ts` for the in-page player:
      - the video item is a `button` named by the new description;
      - activating it inserts one iframe with the `youtube-nocookie.com/embed/<id>?autoplay=1&rel=0`
        src, `title`, `allow`, `allowfullscreen` and
        `referrerpolicy="strict-origin-when-cross-origin"`;
      - focus moves to the iframe;
      - picking a screenshot removes the iframe;
      - a malformed id embeds nothing and keeps the "Watch on YouTube" link;
      - "Watch on YouTube" is an external link shown only while the video is current;
      - no iframe exists before activation.

      Then implement design.md §1–§2 and add the narrow `bypassSecurityTrustResourceUrl` exception
      to `.claude/rules/angular.md`. Verify the spec passes
- [ ] 4.2 Write specs first for the arrows:
      - "Previous item" and "Next item" buttons;
      - next and previous change the viewer and `aria-current`;
      - the ends loop both ways.

      Then implement design.md §3. Verify the spec passes
- [ ] 4.3 Write specs first with `vi.useFakeTimers()` and a stubbed `matchMedia` for the automatic
      change:
      - after 4 s the next item is current;
      - nothing changes while held by `pointerenter` or `focusin`, and it resumes after
        `pointerleave` or `focusout`;
      - picking a thumbnail, an arrow or the play control stops it for good;
      - there is no pause button;
      - with reduced motion there is no change;
      - the timer is cleared on destroy.

      Then implement design.md §4. Verify the spec passes
- [ ] 4.4 Style the arrows (2.75rem circles on `--color-bg` with an `--color-ink` border, at the
      viewer's mid-height edges, SVG like the carousel's), the control row (the "Watch on YouTube"
      link) and the iframe filling the 16:10 frame. Look the patterns up with the
      `modern-web-guidance` skill first. Verify `npm run lint:styles` passes
- [ ] 4.5 Run `npm run extract-i18n` and translate the new units in `src/locale/messages.es.xlf`:
      "Anterior" / "Siguiente" (or longer names), "Ver en YouTube" and the player title. Verify `npm run i18n:check` passes

## 5. Verification

- [ ] 5.1 Browser check with `npm start` (new policy) on `/en/projects/anvil` and
      `/es/projects/anvil` at 390, 768 and 1280 px, light and dark:
      - no request to YouTube before play, and the player loads and plays after it, with no CSP
        violation;
      - the arrows loop;
      - the item changes every 4 s and pauses on hover and focus;
      - any choice stops the change;
      - with reduced-motion emulation nothing moves;
      - the anvil home card shows the panel cover and clicking it opens the detail page;
      - ci-web and Dianto cards still work.
- [ ] 5.2 Check the prerendered `dist/portfolio/browser/es/projects/anvil/index.html`: video
      thumbnail, "Ver en YouTube" link, ten thumbnails and no iframe
- [ ] 5.3 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- `code-reviewer` agent on each task's diff, owner's review, PR (stating that the hosting's
  Content-Security-Policy header must be updated), merge after the owner's OK, update the hosting
  header, archive the change, close PF-16.
