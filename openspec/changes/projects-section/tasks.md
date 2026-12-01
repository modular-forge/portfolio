# Tasks

## 1. Data

- [x] 1.1 Add the project types (`src/app/projects/project.ts`) and `projects.data.spec.ts` first (unique lowercase slugs, `YYYY-MM` dates, both languages non-empty in every text, published projects with at least one link, no `code` link for the private slugs `dianto` and `cash-flow`); verify it fails without data
- [x] 1.2 Add `projects.data.ts` with anvil, ci-web and Dianto in that order, texts drafted from design.md decision 7 and the projects' public READMEs (no hosting or home-server detail in ci-web); show the drafted texts to the owner and verify the data spec passes
- [x] 1.3 Add status and kind labels (`project-labels.ts`, `$localize`) with a spec, extract and translate them, and verify `npm run i18n:check` passes

## 2. Technology logos, covers and store badges

- [x] 2.1 Add `technology.ts` with name and SVG path data from Simple Icons 16.38.1 (CC0) for every technology the data uses, and `TechnologyBadge` (decorative inline SVG with `currentColor`, visible name) with a spec checking the name is announced once and the SVG is hidden; verify it passes
- [x] 2.2 Add `ProjectCover` (typographic cover for `{ detail }`, `<img>` with `width`/`height` and localized `alt` for `{ image }`) with a spec for both variants; verify it passes
- [x] 2.3 Download the official Google Play and App Store badges in English and Spanish into `public/badges/` (unmodified); add `StoreBadges` with a spec first using fixture links (one badge per store link, localized `alt`, link to the store, nothing without store links); verify it passes

## 3. Home section

- [x] 3.1 Add `ProjectCard` with a spec first (status label, name as `h3`, summary in the locale, technologies, store badges, detail link, code link only when present and naming GitHub) and its styles from the design notes (surface, hairline border, 16:10 cover, both themes); verify the spec passes
- [x] 3.2 Add `ProjectsSection` (`h2` "Projects", introduction, cards in data order, `id="projects"`) and place it in `Home` below the hero; link "the projects I've built" in the introduction with `routerLink="/"` `fragment="projects"`; enable anchor scrolling in `provideRouter`; extract and translate; verify the home and section specs pass

## 4. Detail page

- [x] 4.1 Add `projectResolver` with a spec first (known slug returns the project, its title and summary in the locale; unknown slug returns no project and a "not found" title) and the lazy route `projects/:slug` with `withComponentInputBinding()`; verify the spec passes
- [x] 4.2 Add `ProjectDetail` with a spec first (back link to `/#projects`, meta row, single `h1`, summary, cover, store badges, technologies, links, description paragraphs, previous/next links only when they exist, not-found state with its link and `noindex`) and its styles from the design notes; extract and translate; verify the spec passes
- [x] 4.3 Add the `projects/:slug` server route with `getPrerenderParams` from the data and `PrerenderFallback.Client`; run `npm run build` and verify `dist/portfolio/browser/{en,es}/projects/{anvil,ci-web,dianto}/index.html` exist with the localized title, summary and description, and that none contains a store badge
- [x] 4.4 Owner's browser check with `npm start`: home section and detail pages on `/es/` and `/en/` at 320, 390, 768 and 1440 px in both themes (no horizontal scroll, logos legible, dark surface close to the canvas), intro link and back link scroll to the section, previous/next, `/en/projects/anvi` shows not found

## 5. Docs and verification

- [x] 5.1 Update CLAUDE.md's projects rules (`kind`, `cover` instead of `image`, published needs one of `web`, `android`, `ios` or `code`, projects folder now real) and verify `npm run format:check` passes
- [x] 5.2 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK, archive the change, close PF-7.
