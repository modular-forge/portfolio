# Proposal

## Why

The home page promises "the projects I've built", but the site shows none. A recruiter needs to see
what the owner has shipped and how; the approved Claude Design canvas defines a projects section on
the home page and a detail page per project. This change builds both, with the first three
projects, so adding a project later is a data-only pull request.

## What Changes

- Add a typed list of projects in the repository (no CMS, no backend), with bilingual visible texts.
  The first three, in this order:
  - **anvil**: the owner's local project manager (CLI, local web board in Angular and a Claude Code
    plugin, described on its detail page), in development, with a link to its public repository.
  - **ci-web**: the reusable GitHub Actions workflow that verifies, builds and deploys the owner's
    static sites, published, with a link to its public repository.
  - **Dianto**: a hybrid training journal for experienced strength athletes, in development, with
    no links until it is published.
- Add a "Projects" section to the home page: a heading, an introduction and one card per project
  (cover, status, name, summary, technologies, links to the detail page and to the code).
- Add a project detail page per project at `/en/projects/<slug>` and `/es/projects/<slug>`,
  prerendered in both locales: back link, status, date and kind, name, summary, a large cover,
  technologies, links, a longer description and links to the previous and next project. An unknown
  slug shows a "project not found" page in the visitor's language.
- Show the official Google Play and App Store badges, localized, on the cards and the detail page
  of any project that has a store link, and nothing when it has none. None of the first three
  projects has one, so no badge is visible yet; the next published app shows them with a data
  change only.
- Show each technology with its name and a monochrome logo that follows the theme.
- When a project has no screenshot, its cover is typographic (name and a short detail on the
  palette's colours) instead of an image.
- Each detail page has its own title and meta description in the page's language.
- The home introduction links "the projects I've built" to the new section.

### Out of scope

- The header's section navigation and the phone menu: they arrive when the site has more than one
  section (PF-5, PF-6, PF-8). The section number tags of the design ("03") wait for the same.
- Screenshots: the first version uses typographic covers; a screenshot later is a data-only change.
- claude-harness (private repository) and cash-flow (unfinished) are not listed.
- Any mention of the hosting or the home server in the ci-web texts; it says only that it deploys
  to the owner's own server.

## Capabilities

### New Capabilities

- `projects`: the list of projects and what the site shows about them: the home section with its
  cards, the detail page per project, the not-found page, technologies and covers, and the rules
  every project entry follows (unique slug, date format, links per status, private code never
  linked).

### Modified Capabilities

- `home-page`: the introduction links to the projects section.

## Impact

- Code: new `src/app/projects/` (data, types, card, section, detail page, not-found page, technology
  icon), `app.routes.ts` (detail route), `app.routes.server.ts` (prerender parameters for the
  slugs), the home template (section and intro link), `src/locale/messages.es.xlf`, CLAUDE.md's
  projects rules.
- Assets: the official store badges in English and Spanish, downloaded from Google's and Apple's
  badge pages and used under their guidelines; technology logos from Simple Icons (CC0 1.0),
  copied into the repository as SVG path data at a pinned version; no package is installed. Angular has no logo set, and drawing the logos by
  hand would be less faithful.
- Dependencies: none.
- Hosting and CI: no changes. Each project adds two prerendered pages (one per locale); unknown
  slugs fall back to `index.csr.html`, which already exists in each locale folder.
- Privacy: only public facts about the projects; no private repository is linked.
