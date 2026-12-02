# Proposal

## Why

The projects section lays out one card per project in a grid that wraps onto new rows. Every new
project makes the home page taller, and on a phone the cards already form a long vertical list that
the visitor must scroll past to reach the contact section. Showing the projects in a single
horizontal row keeps the section the same height however many projects are added.

## What Changes

- The projects section of the home page shows its cards in one horizontal row that the visitor
  scrolls sideways (touch, trackpad, mouse wheel with Shift, keyboard), and each scroll comes to
  rest on a card (CSS scroll snap).
- Wide screens show several cards at once; narrow screens show one card at a time, a little
  narrower than the screen, so the edge of the next card shows that there are more.
- "Previous" and "Next" buttons move the row one card at a time. They are disabled at each end of
  the row and hidden when every card already fits, as happens today with three projects on a wide
  screen.
- Each card is announced as a slide with its position ("2 of 3"), and the position the row comes
  to rest on is announced politely to screen readers. All new texts are in English and Spanish.
- Without JavaScript (the prerendered page before the app starts) the row still scrolls and snaps;
  only the buttons wait for the app.
- Smooth scrolling from the buttons happens only when the visitor has not asked for reduced motion.
- One swipe moves one card, and cards fade and grow as they come into view and fade and shrink as
  they leave, following the scroll (decorative, not shown under reduced motion or in browsers
  without scroll-driven animations).
- On desktop the buttons take no space of their own, so the section keeps the same spacing as the
  others.

Out of scope:

- The project detail page, its previous/next links and the project data. No new project is added.
- Looping from the last card back to the first, autoplay, and dot markers per card (see
  `design.md`).
- Screenshots and video on project pages (PF-15, a separate change).

No new dependency: Angular, CSS scroll snap and a small amount of component code cover it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: the "Projects section on the home page" requirement changes from one card per project
  in a wrapping layout to a horizontal, snapping row with previous/next controls, slide positions
  and a status announcement.

## Impact

- `src/app/projects/projects-section/` (template, styles, component and its spec); probably a small
  carousel component or directive under `src/app/projects/` if it keeps the section readable.
- `src/locale/messages.es.xlf`: new translation units for the controls, slide labels and status.
- `ProjectCard` keeps its content; at most its width rules adapt to the row.
- No change to routes, prerendering, the Content-Security-Policy or the data model.
