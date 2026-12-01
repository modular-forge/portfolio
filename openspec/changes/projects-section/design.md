# Design

## Context

- The shell, the home hero and the route-based page metadata exist (`home-page`): `PageMetadata`
  takes `title` and `description` from the deepest active route's `data`, and resolved data is part
  of a route snapshot's `data`.
- Every route is prerendered (`app.routes.server.ts` has one `**` rule). Each locale folder has its
  own `index.csr.html`, served by the hosting for paths with no prerendered file.
- CLAUDE.md already plans the data file (`src/app/projects/projects.data.ts`), its fields, link
  formats as template literal types and the checks of `projects.data.spec.ts`.
- The design canvas (Claude Design) defines the cards and the detail page; dimensions are in the
  owner's design notes. The dark surface token is an 8 % Nile tint on Indigo, close to the canvas's
  `#0c2050`; it is checked on the cards in the browser and changed only if it differs visibly.

## Goals / Non-Goals

**Goals:**

- Adding, reordering or editing a project touches only `projects.data.ts` (and an image if it has
  one); everything else derives from the list.
- Detail pages are complete in the prerendered HTML of each locale, metadata included.
- No new package, no request to another origin, nothing that a `script-src 'self'` policy blocks.

**Non-Goals:**

- Filtering, search or pagination of projects.

## Decisions

### 1. Data model

`src/app/projects/project.ts` holds the types; `projects.data.ts` exports `PROJECTS: readonly
Project[]` in display order.

```ts
type Localized = { en: string; es: string };
type ProjectStatus = 'published' | 'in-development' | 'archived';
type ProjectKind = 'mobile-app' | 'web-app' | 'developer-tool';
interface ProjectLinks {
  web?: `https://${string}`;
  android?: `https://play.google.com/store/apps/details?id=${string}`;
  ios?: `https://apps.apple.com/${string}`;
  code?: `https://github.com/${string}`;
}
interface Project {
  slug: string;
  name: string;               // a product name, not translated
  summary: Localized;         // card text and meta description
  description: readonly Localized[]; // paragraphs of the detail page
  technologies: readonly TechnologyId[];
  status: ProjectStatus;
  kind: ProjectKind;
  date: `${number}-${number}`; // checked as YYYY-MM by the spec
  links: ProjectLinks;
  cover: { detail: string } | { image: string; alt: Localized }; // detail: e.g. "anvil serve"
}
```

- `kind` is new compared with CLAUDE.md: the detail page's meta row shows it ("Developer tool",
  "Mobile app"). `image` becomes part of `cover` because a project may have none.
- Descriptions are paragraphs of plain text, rendered with `@for` into `<p>`: no HTML in data, so
  nothing is bound with `innerHTML`.
- The published-project rule becomes "at least one of `web`, `android`, `ios` or `code`": ci-web is
  published and only has source code. CLAUDE.md is updated to match.
- `projects.data.spec.ts` checks the entry rules of the spec. A private-repository rule cannot be
  read from the data, so the spec keeps an explicit list of private slugs (`dianto`, `cash-flow`)
  that must have no `code` link.
- Status and kind labels are `$localize` messages in one place (`project-labels.ts`), not data.

### 2. Components and routes

- `ProjectCard` (`projects/project-card/`): one card, input `project`. The home section renders
  `@for (project of projects; track project.slug)`.
- `ProjectsSection` (`projects/projects-section/`): heading, introduction and cards; used by `Home`
  below the hero, with `id="projects"`.
- `ProjectDetail` (`projects/project-detail/`): one skeleton page for every project, route
  `projects/:slug`, lazy. A resolver (`projectResolver`) looks the slug up and returns
  `{ project, title, description }` or `{ project: null, title, description }` for not found, so
  `PageMetadata` gets the project's title and summary without changes. The component reads the
  resolved `project` with an input (`withComponentInputBinding()` in `provideRouter`).
- Not found is a state of `ProjectDetail`, not a separate route: the URL keeps the mistyped slug
  and the page shows the message and the link back.
- Links: back link and intro link use `routerLink="/"` with `fragment="projects"`; detail links use
  `routerLink` to `/projects/<slug>`; external links are plain `<a href>` with a visible
  destination ("Source code on GitHub"), `rel="noopener"` not needed without `target`, and no
  `target="_blank"`.
- Fragment scrolling needs `withInMemoryScrolling({ anchorScrolling: 'enabled',
  scrollPositionRestoration: 'enabled' })`; a detail page opens at the top.

### 3. Prerendering

`app.routes.server.ts` gets, before `**`:

```ts
{ path: 'projects/:slug', renderMode: RenderMode.Prerender,
  getPrerenderParams: async () => PROJECTS.map(({ slug }) => ({ slug })),
  fallback: PrerenderFallback.Client }
```

Each locale build prerenders `/<locale>/projects/<slug>/index.html`; an unknown slug is served
`index.csr.html` by the hosting and renders "not found" in the browser. The build output is checked
for the three folders per locale.

### 4. Store badges

`StoreBadges` (`projects/store-badges/`) takes the project's links and renders, for each of
`android` and `ios` that is present, a link whose content is the official badge image of the
build's language (`public/badges/google-play-{en,es}.png`, `app-store-{en,es}.svg`), with `alt`
"Get it on Google Play" / "Disponible en Google Play" and "Download on the App Store" /
"Descárgalo en el App Store" and the same height (48 px on the detail page, 40 px on cards).
With neither link it renders nothing. The files are downloaded once from Google's badge page and
Apple's marketing toolbox. The artwork is unmodified; only the transparent margin of the Google Play
PNGs is trimmed, because the English and Spanish files come with different margins and the badges
must line up at the same height. The guidelines' clear space and minimum size are kept by the gap
between badges and the 40 px minimum height.
Because no listed project has a store link, its spec uses a fixture project to prove the badges
appear, and the build is checked to contain no badge markup.

### 5. Technology logos

`projects/technology.ts` maps a `TechnologyId` (`'angular' | 'typescript' | 'nodejs' |
'github-actions' | 'ionic' | 'capacitor' | 'supabase' | 'claude' | …`) to `{ name, path }`, where
`path` is the SVG path data copied from Simple Icons 16.38.1 (CC0 1.0), with a comment naming the
version and the licence. `TechnologyBadge` renders `<svg viewBox="0 0 24 24" aria-hidden="true"
focusable="false"><path [attr.d]="path" fill="currentColor"/></svg>` followed by the name.

- Inline SVG takes the text colour, so it follows both themes, needs no request and is not affected
  by a CSP's `img-src`.
- Alternatives: the `simple-icons` npm package (a dependency for ~10 icons, and it ships thousands);
  `<img src="*.svg">` (cannot take `currentColor`); CSS `mask-image` (fine, but one request per
  logo and less obvious markup).
- Only icons for technologies used by a listed project are added; a new technology is a new entry
  in the map, which the type then allows in the data.
- Brand use: logos identify the technology next to its name (nominative use); Simple Icons' own
  disclaimer applies and is linked in the comment.

### 6. Typographic cover

`ProjectCover` renders, for `{ detail }`, a box with the aspect ratio of its context (16:10 on the
card, 21:9 on the detail page) showing the name in Fraunces and the detail in JetBrains Mono, on
`--color-bg` with a hairline border: the canvas sets the cover in the page colour inside the
`--color-surface` card, so it reads as an inset. It is `aria-hidden="true"` because the name is the
heading right next to it. For `{ image, alt }` it renders an `<img>` with `width`/`height`,
`loading="lazy"` on the home page and the localized `alt`. Covers and badges use a plain `<img>`,
not `NgOptimizedImage`: without an image CDN loader it builds no `srcset`, the files are optimised
once, and the App Store badges are SVG.

### 7. Copy

Texts live in the data file in both languages. Drafts (the owner reviews them in the PR):

- Section intro: "Products of my own, published or on their way." / "Productos propios, publicados
  o en camino."
- anvil: local, dependency-free project manager for one person with many projects; items as
  Markdown and JSON in a private git repository, a local web board in Angular and a Claude Code
  plugin that gives each session the project's briefing and keeps items up to date. Detail
  "anvil serve". Technologies: TypeScript, Node.js, Angular, Claude.
- ci-web: reusable GitHub Actions workflow for static sites: verifies and builds once, deploys each
  push to `main` to the owner's own server and checks from the Internet that the new version is
  live; pinned by commit SHA and kept up to date by Dependabot. Detail
  "uses: modular-forge/ci-web". Technologies: GitHub Actions, Node.js.
- Dianto: hybrid training journal for intermediate and advanced strength athletes: logs sessions
  and tracks progress over time. Detail "Dianto". Technologies: Angular, Ionic, Capacitor,
  TypeScript, Supabase.

## Risks / Trade-offs

- [Unknown slugs return HTTP 200 with a "not found" page] → Static hosting has no per-path status;
  the page sets `<meta name="robots" content="noindex">` so it is not indexed.
- [Logo path data copied by hand can drift from upstream] → Pinned version in a comment; logos
  change rarely and a wrong one is visible in review.
- [`kind` and `cover` extend the planned model] → CLAUDE.md is updated in the same change.
- [Copy drafted from READMEs may overstate a project] → Every text is shown to the owner before
  commit.

## Migration Plan

Normal merge and deployment. Rollback is a revert; new URLs disappear with it.
