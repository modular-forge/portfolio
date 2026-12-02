# Tasks

## 1. Carousel component

- [x] 1.1 Write the spec first for a `ProjectsCarousel` component under `src/app/projects/` that wraps the projects list: group named "Projects" with `aria-roledescription="carousel"` (not another landmark), focusable list named "Project cards", one slide per project labelled "N of M", previous/next buttons named in the page's language, empty `role="status"` on load; then implement the markup (no behaviour yet) and verify the spec passes
- [x] 1.2 Write specs first for the behaviour with stubbed geometry (`scrollLeft`, `scrollWidth`, `clientWidth`, card offsets): buttons hidden when nothing overflows, "Previous" disabled at the start and "Next" at the end, next/previous scroll the track (not the page) to the adjacent card start, rapid clicks build on the pending target, focus moves to the other button when the focused one becomes disabled, the status announces "Project N of M" only after a user-initiated settle, `behavior: 'auto'` under reduced motion; implement with `afterNextRender`, `scrollend` plus a debounced `scroll` fallback, a `ResizeObserver` and `DestroyRef` cleanup (design.md §5–§8); verify the specs pass
- [x] 1.3 Style the track and controls (scroll snap, `overscroll-behavior-x: contain`, smooth scrolling only under `prefers-reduced-motion: no-preference`, ~85 % cards below about 40rem through a container query and readable widths above it, 24×24 px targets, `:focus-visible`, `touch-action: manipulation`, reserved space for the buttons so they cause no layout shift) using the tokens in `styles.scss`; verify `npm run lint:styles` passes

## 2. Projects section

- [x] 2.1 Update `projects-section.spec.ts` first (cards still in list order inside the carousel, heading and intro unchanged), then render the cards through `ProjectsCarousel` and remove the wrapping grid; verify the section and home specs pass
- [x] 2.2 Run `npm run extract-i18n`, translate the new units in `src/locale/messages.es.xlf` ("Anterior"/"Siguiente" or equivalent, "N de M", "Proyecto N de M", the carousel name) and verify `npm run i18n:check` passes

## 3. Adjustments after the owner's first look

- [x] 3.1 Replace the arrow glyphs with decorative inline SVG drawn like the theme toggle's icon; update the spec's check of the decorative part first; verify the carousel spec passes
- [x] 3.2 From a 64rem wide row, position the controls over the track's top end corner instead of in a row of their own; verify in a browser at 1280 px that the gap between the projects heading and the cards equals the experience section's, and at 390 px that the reserved row stays
- [x] 3.3 Add `scroll-snap-stop: always` to the slides and the entry/exit card animation (design.md 7b) inside `prefers-reduced-motion: no-preference` and the `@supports` check; verify in a browser that a card in place is at full opacity and size, that entering and leaving cards animate with swipe and buttons, and that reduced-motion emulation shows no effect; `npm run lint:styles` passes

## 4. Verification

- [x] 4.1 Browser check with `npm start` on `/en/` and `/es/` at 390, 768 and 1280 px, light and dark: the row scrolls and snaps by touch emulation, trackpad and keyboard; the next card peeks on a phone; buttons hidden at 1280 px with three projects and working where there is overflow; reduced-motion emulation jumps without animation; the page scrolls vertically over the row; no layout shift when the app starts
- [x] 4.2 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- `code-reviewer` agent on the diff, owner's review, PR, merge after the owner's OK, archive the change, close PF-14.
