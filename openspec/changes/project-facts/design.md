# Design

## Context

- `ProjectCard` already opens with a mono eyebrow, `<p class="meta">`: the "Project" type framed as
  a tag, then the status (`project-card.scss`, `.meta` and `.type`).
- `ProjectDetail` has a meta row instead: the status as an outlined pill (filled when published),
  then `date · kind`.
- Labels for type, status and kind are `$localize` texts in `project-labels.ts`. Visible data texts
  are `{ en, es }` read with `injectLocalized()`.
- The tasks run in parallel groups with one agent each (`openspec/config.yaml`), so the component
  APIs below are fixed here: specs and code are written by different agents at the same time.

## Goals / Non-Goals

**Goals:**

- One eyebrow and one facts strip, each a small presentational component used by both the card and
  the detail page, so the two places cannot drift apart.
- Everything is computed from the project's data at render time and prerendered with the page.

**Non-Goals:**

- Article eyebrows (`ArticleCard`, `ArticleDetail`) stay as they are.
- No date formatting by locale: the date stays `YYYY-MM`, as on the detail page today.

## Decisions

### 1. `platforms` as a typed union in the data

`project.ts` gains `ProjectPlatform = 'android' | 'ios' | 'web' | 'cli' | 'github-actions' |
'claude-code'` and a required `readonly platforms: readonly ProjectPlatform[]` on `Project`, in
display order. Required rather than optional so that a new project cannot forget it, and the
compiler rejects an unknown value.

Alternative considered: deriving platforms from the links. Rejected: Dianto runs on Android and iOS
but has no store link yet, and anvil's CLI and plugin have no link of their own.

Values: anvil `['cli', 'claude-code']`, ci-web `['github-actions']`, Dianto `['android', 'ios']`.
anvil's local board is part of the CLI (it is started with `anvil serve` and has no address of its
own), so it is not listed as Web.

### 2. Platform names are not translated

`project-labels.ts` gains `platformLabel(platform)`, backed by a plain record of product names
(Android, iOS, Web, CLI, GitHub Actions, Claude Code). They read the same in both languages, so
they are not `$localize` texts and add no translation units.

### 3. `ProjectEyebrow` component

`src/app/projects/project-eyebrow/project-eyebrow.ts`, selector `app-project-eyebrow`, a required
input `project: Project` and an optional input `type: string` (the card passes
`typeLabel('project')`). It renders a single `<p class="eyebrow">` holding, in order:

1. when `type` is set, `<span class="type">` with it: the card's type tag, now styled in
   `project-eyebrow.scss`;
2. the kind label (`kindLabel`), the status label (`statusLabel`, in an element with class `status`
   and, for a published project, also `published`) and each platform label, each in its own
   `<span>`;
3. between two items, a separator `<span aria-hidden="true">·</span>`, so screen readers read only
   the words.

An input rather than projected content (`<ng-content />`): a component cannot tell from its
template whether anything was projected, and guessing from the DOM breaks hydration, where the
paragraph already holds the prerendered items. With an input the separators follow from the data
alone.

A paragraph with spans rather than a list: the eyebrow is one phrase, and a list would make screen
readers announce "list, 4 items" before every card.

The detail page loses its outlined status pill: one eyebrow style in both places. The `status` and
`published` classes stay available for the styles task to keep a published accent if it wants one.

### 4. `ProjectFacts` component

`src/app/projects/project-facts/project-facts.ts`, selector `app-project-facts`, one required input
`project: Project`. It renders a `<dl class="facts">` with two `<div>` groups, each a `<dt>` and a
`<dd>`:

- "Since" (`i18n`) / the project's `date`;
- "Code" (`i18n`) / "Open source" when `project.links.code` is set, otherwise "Private" (both
  `i18n`).

A description list gives assistive technology the label and value pairs; `<div>` grouping inside
`<dl>` is valid HTML and lets the styles lay each pair out as one unit.

### 5. Placement

- Card: `<app-project-eyebrow [type]="type">` replaces `<p class="meta">`, and the card's `.type`
  rule moves to `project-eyebrow.scss` (styles task);
  `<app-project-facts>` goes right after the summary, before the technologies.
- Detail: `<app-project-eyebrow>` replaces `<p class="meta">` in the header, above the `h1`;
  `<app-project-facts>` goes after the summary, before the store badges. `ProjectDetail` drops its
  `status` and `kind` computeds, which move into the eyebrow.

## Risks / Trade-offs

- [The card eyebrow gets longer: up to six items on a ~300 px card] → it wraps as a flex row with
  gaps; the styles task checks it at 375 px and 320 px in both languages.
- [The header layout shift found in IN-3 makes CLS measurements noisy] → the styles task compares
  CLS against `main` rather than against zero, and only reports a regression.
- [Parallel agents share one working tree] → no two tasks in a group touch the same file (see
  `tasks.md`); i18n extraction runs alone after every template change.
