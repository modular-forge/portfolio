# Design

## Context

`ProjectsSection` renders `<ul class="cards">` with one `<li><app-project-card></li>` per entry of
`PROJECTS`, laid out with a wrapping CSS grid (`repeat(auto-fill, minmax(min(100%, 20rem), 1fr))`).
The page is prerendered, the app is zoneless, and the browser target is Baseline Widely available.
Browser-only code in the project runs inside `afterNextRender` (see `ThemeToggle`). Requirements
are in `specs/projects/spec.md`.

## Goals / Non-Goals

**Goals:**

- Native scrolling is the base: CSS scroll snap does the work, and the component code only adds the
  buttons, their state and the announcement.
- The carousel logic sits in one small component so `ProjectsSection` stays a plain list of cards,
  and can be reused later (for example by a screenshot gallery in PF-15) without promising it now.

**Non-Goals:**

- Looping, dot markers and autoplay (see Decisions).
- A script fallback for the card animation (see Decisions, 7b).

## Decisions

### 1. CSS scroll snap with HTML buttons, no carousel library

The track is a flex row with `overflow-x: auto`, `scroll-snap-type: x mandatory` and
`scroll-snap-align: start` on each card. Previous/next are native `<button>` elements placed
before the track in DOM order. `::scroll-button()` and `::scroll-marker` are not Baseline and are
not used. A library would add a dependency for what the platform already does.

### 2. Finite navigation instead of looping

The `modern-web-guidance` carousel guide loops by default, parking the first or last slide with CSS
`order` and compensating scrolls. That machinery exists for one-slide-per-view carousels; here
several cards are visible on desktop and the list is short, so looping would show the same project
twice in a row and confuse the reading order. Buttons are disabled at the ends instead, with focus
moved to the opposite button when the focused one becomes disabled (the guide's rule for finite
carousels).

### 3. No dot markers

The guide adds one marker per slide. With several cards visible at once, a row of dots does not map
to "the current card", and every card already has its own link and heading to jump to. Position is
given to assistive technology by the slide labels and the status message instead. If the list
grows past roughly eight projects, markers can be reconsidered in a separate change.

### 4. Card width by container, not by viewport

The section's content box is the reference, through a size container query on the section
(Baseline Widely available): below about 40rem a card takes ~85 % of the row so the next one peeks
in; above it, cards keep a readable width of about 20–22rem and as many as fit are shown. This keeps
the layout right inside `--content-max` and the page gutter.

### 5. State from the real scroll position

On `scrollend`, and on a debounced `scroll` listener where `scrollend` is missing (it is only
Newly available), the component reads `scrollLeft`, `scrollWidth` and `clientWidth` and derives
three signals: `atStart`, `atEnd` and `overflows`. Buttons are hidden when `overflows` is false;
if one of them has focus then, focus moves to the track.

Each card's scroll position is its `offsetLeft` minus the first card's, capped at the row's end
(`scrollWidth - clientWidth`). That holds while the track has no inline padding, or a
scroll-padding equal to it, which the styles keep. Next/previous go to the first such position past
(or before) the current one and call `track.scrollTo({ left, behavior })` on the track only,
never `scrollIntoView()`, so the page itself does not move. Near the end of a wide row several cards
share the end position, so a step skips to the next real move, and when there is none nothing is
scrolled. Rapid clicks build on the pending target, cleared on settle.

The card in place is the one whose position is nearest to `scrollLeft`, except at the end of a row
that overflows, where it is the last card: there the last cards are all visible but the first of
them is the nearest, and announcing the last one tells the visitor the end was reached.

A `ResizeObserver` on the track and on each card recalculates the state when the viewport or the
cards' own size (fonts, content) changes; it never announces.

### 6. Accessibility markup

The wrapper is a `group` (not a `region`: the section is already the "Projects" landmark) with
`aria-roledescription` "carousel" and the name "Projects"; the `<ul>`/`<li>` list stays, with
`role="list"` (Safari drops list semantics under `list-style: none`) and the name "Project cards",
and each `<li>` gets `aria-roledescription="slide"` and an `aria-label` with its position ("2 of 3",
localized with `$localize`). The track has `tabindex="0"` so arrow keys scroll it. A visually hidden `role="status"` paragraph is filled only
when the settled card changes after a user action, never on load. Buttons have text names localized
with `i18n` attributes and a decorative inline SVG arrow (`aria-hidden`, drawn like the theme
toggle's icon, so it looks the same on every system; the site font has no arrow glyphs), at least
24×24 px targets, `:focus-visible` outlines and `touch-action: manipulation`.

On a narrow row the buttons sit in a row of their own above the track, reserved even while they
are hidden so that showing them never moves the cards. From a 64rem wide row (desktop) they are
positioned over the top end corner of the track, inside the gap the section already has between
its heading and its content, so the projects section keeps the same spacing as the other sections.
There they are 2rem square instead of the 2.75rem touch target (a wide row means a pointer, and
2rem is above the 24 px minimum), so they and their focus outline clear the intro text.

### 7. Motion and overscroll

`scroll-behavior: smooth` is set on the track only inside `prefers-reduced-motion: no-preference`;
the script passes `behavior: 'smooth'` only when `matchMedia('(prefers-reduced-motion: reduce)')`
does not match. `overscroll-behavior-x: contain` is a progressive enhancement (unsupported in
Safari) and needs no fallback; the shorthand is not used so vertical page scrolling is untouched.
`scroll-snap-stop: always` on the slides keeps a fast swipe to one card.

### 7b. Cards entering and leaving

Each slide runs two scroll-driven animations on its own inline view timeline: `entry` fades it in
from 60 % opacity and 92 % scale (60 %, not lower: a card half out
at the end of a row is still content to read), `exit` does the reverse. Being tied to the scroll position, they
follow a swipe and a button scroll alike, and a slide fully in view sits between the two ranges at
full opacity and size. Only `opacity` and `scale` are animated (compositor-friendly).

Scroll-driven animations are only Newly available (since 2026-10), and the effect is decorative,
so it is a progressive enhancement without a script fallback, as the `carousel-slide-effects` guide
recommends: inside `prefers-reduced-motion: no-preference` and
`@supports ((animation-timeline: view()) and (animation-range: entry))`. Other browsers show the
cards without the effect.

### 8. Browser-only code

All DOM measuring and listeners are set up in `afterNextRender` and removed through `DestroyRef`,
so prerendering never touches `window` and the prerendered HTML is a working scrollable list with
the buttons hidden until the app starts.

## Risks / Trade-offs

- [jsdom has no layout, so unit tests cannot scroll] → The component reads geometry through a few
  small methods that specs stub (`scrollLeft`, `scrollWidth`, `clientWidth`, card offsets); the
  real scrolling and snapping is checked in a browser at 390, 768 and 1280 px.
- [Horizontal content can be missed by visitors] → The peeking card on phones, the visible buttons
  when there is overflow, and the section heading keep it discoverable.
- [Buttons hidden before hydration could cause a layout shift when they appear] → They are placed in
  the section header row, reserved space in CSS, so showing them does not move the cards.
- [Today the three projects fit on desktop, so the controls are rarely seen] → Expected; they
  appear as soon as a fourth project does not fit.
