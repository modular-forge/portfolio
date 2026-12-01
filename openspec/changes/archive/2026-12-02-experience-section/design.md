# Design

## Context

- The home page has the hero and the projects section (`projects`); sections share the canvas
  pattern (top rule, heading | introduction from the desktop breakpoint), currently written inside
  `ProjectsSection`'s stylesheet.
- The header (`SiteHeader`) holds the brand, the language switcher and the theme toggle. Fragment
  links (`routerLink="/" fragment="…"`) already scroll to sections (`withInMemoryScrolling`).
- `theme-init.js` adds `html.js` before the first paint; the theme toggle already uses it to stay
  hidden without JavaScript.
- Baseline target: Widely available. The Popover API is Newly available (2025-01), so outside it.

## Goals / Non-Goals

**Goals:**

- Adding a section later adds one entry to a list of section links, not markup in the header.
- The phone menu works with keyboard and screen readers, and the links stay reachable without
  JavaScript.
- Experience texts live in a typed data file in both languages, like the projects.

**Non-Goals:**

- Current-section highlighting (scrollspy), a sticky header or animations of the menu.

## Decisions

### 1. Experience content as data

`src/app/experience/experience.data.ts` exports the section's content, typed in
`experience.ts`:

```ts
interface ExperienceCase {
  employer: string;          // "NTT DATA"
  client: Localized;         // unnamed description
  title: Localized;
  context: Localized; problem: Localized; action: Localized; result: Localized;
}
interface Position { from: number; to: number | null; role: Localized; employer: string }
export const CASES: readonly ExperienceCase[];
export const DAY_TO_DAY: readonly Localized[];   // items of the "Day to day" list
export const POSITIONS: readonly Position[];     // most recent first
```

Labels ("Context", "Problem", "What I did", "Result", "Day to day", "now") are `$localize` texts in
the template. `experience.data.spec.ts` checks both languages in every text, positions ordered
most recent first, and that each `client` text describes the client as an occupational health
organisation ("occupational health" / "salud laboral"). A deny list of client names is not
possible without writing the name into the public repository, so the owner reviews every text.

### 2. Section components

- `ExperienceSection` (`src/app/experience/experience-section/`): heading, introduction, one
  `<article>` per case with `<h3>` and a `<dl>` of the four parts (term = label, description =
  text), "Day to day" as `<h3>` + `<ul>`, and the timeline as `<h3>` + `<ol>` of
  `<time>`-marked years, role and employer.
- The section heading pattern (rule, heading | intro grid) moves to global classes in
  `styles.scss` (`.home-section`, `.section-heading`, `.section-intro`) so both sections share it;
  `ProjectsSection` switches to them. Component stylesheets keep only their own parts.
- `Home` renders hero, `<app-experience-section />`, `<app-projects-section />`; the introduction
  links "how I've worked on real cases" with `routerLink="/" fragment="experience"`.

### 3. Section navigation

- `SECTION_LINKS` (`src/app/layout/section-nav/section-links.ts`): ordered `{ fragment, label }`
  with `$localize` labels: `experience` "Experience", `projects` "Projects". A new section adds an
  entry. A spec checks every fragment exists as an `id` in the home page.
- `SectionNav` (`src/app/layout/section-nav/`): `<nav aria-label="Sections">` with a menu button
  (`type="button"`, `aria-expanded`, `aria-controls`, visible text "Menu" plus a decorative icon)
  and the list (`<ul id>`), which contains the links and, as its last item, the theme toggle.
  - Open state is a signal. The list is hidden while closed on narrow screens; Escape, following
    a link, moving focus out of the navigation and clicking outside it close it; Escape returns
    focus to the button. It does not close on window resize: on phones `resize` fires when the
    address bar shows or hides, which would close the menu under the visitor's finger. If the
    window grows past the breakpoint with the menu open, the open state is simply not shown.
  - Without JavaScript (`html:not(.js)`), the button is hidden and the list is shown as a wrapped
    row under the brand, so links stay reachable; the theme toggle is hidden there anyway.
- Layout by a container-independent breakpoint: below `48rem` the button shows and the list is a
  panel under the header (full width, surface background, hairline border, links as 44 px rows);
  from `48rem` the button is hidden and the list is an inline row with the theme toggle at its
  end. `hidden` only applies in the narrow layout (CSS shows the list from `48rem` regardless).
- `SiteHeader` becomes: brand, `<app-section-nav />`, language switcher. The theme toggle moves
  into the navigation's list, so on phones it lives in the menu as in the canvas.
- Alternatives: the Popover API (outside the Baseline target; the polyfill is a dependency);
  `<details>`/`<summary>` (inconsistent screen-reader announcements); script-measured collapse
  (more code than a fixed breakpoint for two links).

### 4. Copy

Drafted from the owner's CV, shown to the owner before commit:

- Intro: "Real cases: the context, the problem, what I did and the result." / "Casos reales: el
  contexto, el problema, lo que hice y el resultado."
- Client: "client: an occupational health organisation" / "cliente: una organización de salud
  laboral".
- Case 1 "End-to-end expense compensation" / "Compensación de gastos de punta a punta".
- Case 2 "A critical upgrade on arrival" / "Una actualización crítica al llegar".

## Risks / Trade-offs

- [A fixed `48rem` breakpoint may be too narrow once four links exist] → Re-check when PF-6/PF-8
  add their links; the breakpoint is one token.
- [Moving the section pattern to global styles touches `ProjectsSection`] → Its spec and the
  owner's visual check cover the change.
- [The theme toggle moves inside the navigation] → Its own spec keeps working; the header spec
  checks it is still in the banner.

## Migration Plan

Normal merge and deployment; rollback is a revert.
