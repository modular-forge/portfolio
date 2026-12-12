# Proposal

## Why

A project card and a project page tell a visitor what a product is only through its summary: the
card's eyebrow names the type and the status, and the page's meta row adds the date and the kind,
but nothing says where the product runs or whether its code can be read. The forge redesign
(PF-20) left the techsy-style product blocks for a later change: a mono eyebrow and a short strip of
real facts per project, so that each product reads as something that exists and runs (techsy.io is
inspiration only; nothing is copied). This is that change (PF-21).

## What Changes

- Each project gets a `platforms` field: the platforms it runs on, from a fixed list (Android, iOS,
  Web, CLI, GitHub Actions, Claude Code). The data checks require at least one, no repeats, and
  Android or iOS whenever the project has that store's link.
- A project's eyebrow, in the mono label style, reads its kind, its status and its platforms
  ("Mobile app · In development · Android · iOS"). On a card it follows the "Project" type tag; on
  the detail page it replaces the meta row (status, date and kind).
- A strip of two facts, taken only from the data, follows the summary on the card and on the
  detail page:
  - **Since**: the project's `date` (`YYYY-MM`).
  - **Code**: "Open source" when the project has a public source code link, "Private" otherwise.
- New visible texts (fact labels and values) are in English and Spanish. Platform names are product
  names and are not translated.
- The anvil, ci-web and Dianto entries get their platforms.

## Out of scope

- Screenshots in device frames (phone or browser bezels): a later idea, not part of this change.
- Invented figures (downloads, users, stars) or any fact not already in `projects.data.ts`.
- Articles: their card and page keep their current eyebrow (type tag and date).
- Changes to the carousel, the gallery, the store badges or the technology badges.
- New project kinds or statuses.

No new dependency.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: the project card and the project detail page show the eyebrow (kind, status,
  platforms) and the facts strip; the detail page's meta row is replaced; project entries gain the
  `platforms` rules.

## Impact

- Data and types: `src/app/projects/project.ts` (`ProjectPlatform`, `platforms`),
  `projects.data.ts`, `project-labels.ts` (platform, fact labels), `projects.data.spec.ts`.
- Components: two new presentational components in `src/app/projects/` (eyebrow and facts strip),
  used by `ProjectCard` and `ProjectDetail`, with their specs and styles.
- i18n: new units in `src/locale/messages.es.xlf`.
- Docs: the project fields in `CLAUDE.md` ("Projects section").
- No change to routes, prerender, CSP or dependencies.
