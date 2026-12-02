# Design

## Context

- Home sections follow the pattern in CLAUDE.md ("Home sections"): a component in `Home` with
  `id`, `aria-labelledby` and the global `.home-section` classes, data in a typed file, and an entry
  in `SECTION_LINKS`.
- `technology.ts` (ids, names, Simple Icons 16.38.1 path data) and `TechnologyBadge` live in
  `src/app/projects/`; `TechnologyId` is declared in `project.ts`.
- The experience timeline already renders years with `<time>` and the hidden dash.

## Goals / Non-Goals

**Goals:**

- One technology list and one badge for projects and education.
- A technology without a logo renders cleanly, so the CV list needs no curation for icons.

**Non-Goals:**

- Proficiency levels, years per technology or charts.

## Decisions

### 1. Shared technology folder

Move `technology.ts` (with `TechnologyId`, now declared there) and `technology-badge/` to
`src/app/technology/`; `project.ts` imports the type. `Technology.path` becomes optional; the badge
renders the `<svg>` only when there is a path. New ids for the CV's technologies, with path data
from the same Simple Icons version where it exists (Cordova, HTML5, CSS, PrimeNG, .NET,
PostgreSQL, Git, GitLab, SonarQube Server, Jasmine, Jira, Confluence, npm). Without a logo:
Angular Material, Visual Basic, SQL Server, DB2, AWS, OpenAI Codex, OpenSpec, Karma, REST and
SOAP APIs. A badge spec checks a technology without a logo shows its name and no `<svg>`.
Alternative: a separate chip component for education. Rejected: two looks for the same thing.

### 2. Education data and section

`src/app/education/education.data.ts` (types in `education.ts`):

- `STUDIES: { from, to, title: Localized, school: Localized }[]`, most recent first;
- `LANGUAGES: { name: Localized, level: Localized }[]`;
- `STACK_SUMMARY: Localized`, with the two key phrases marked for `<strong>` by splitting the text
  into parts (`{ text, strong }[]` per language) so no HTML lives in data;
- `TECHNOLOGY_GROUPS: { title: Localized, technologies: TechnologyId[] }[]` in display order.

`EducationSection` (`src/app/education/education-section/`): `h2` "Education"; a two-column grid
from the desktop breakpoint: left "Studies" (`h3` + `ol` like the timeline) and "Languages" (`h3`
+ `ul`); right "Technical background" (`h3`, the summary, then one `h4` and `ul` of badges per
group). `Home` places it between experience and projects; `SECTION_LINKS` gets `education`
between them, and its existing spec checks the order.

### 3. Profile links in the footer

`src/app/contact/contact.ts` gets `LINKEDIN_URL` (the profile URL from the CV, percent-encoded as
there) and `GITHUB_URL` (`https://github.com/modular-forge`), next to the address, as typed
`https://` constants. `SiteFooter` renders, after the address, "LinkedIn" and "GitHub" as plain
links (no `target`, so they open in the same tab like every other external link of the site).
The visible names are brand names, so they are not translated. PF-8's contact section reuses the
same constants.

### 4. Copy

From the CV: studies and languages as in the proposal. Group titles "Front end and mobile" /
"Frontend y móvil", "Back end" / "Backend", "Data and cloud" / "Datos y cloud", "Generative AI" /
"IA generativa", "Tools" / "Herramientas". Section intro: "Where I studied, the languages I speak
and the technologies I work with." / "Dónde estudié, los idiomas que hablo y las tecnologías con
las que trabajo." Shown to the owner before commit.

## Risks / Trade-offs

- [Moving the technology files touches the projects feature] → Pure move plus an optional field;
  the projects specs run unchanged.
- [A long tools list makes the section tall on phones] → Badges wrap; groups stack with small gaps.

## Migration Plan

Normal merge and deployment; rollback is a revert.
