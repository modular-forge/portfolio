<!-- claude-harness base layer. The current structure of the project, kept short: update the
affected sections when the structure changes (in such a change, the last OpenSpec group before
the definition of done does it),
never append a history. Business rules live in openspec/specs/; why a change was made lives in
its archived proposal and design. -->

# Architecture

## Overview

A personal portfolio at https://modular-forge.dev: who the owner is, the projects and articles
they have written, their experience and education, and a way to contact them. It is an Angular
app prerendered at build time into static HTML, one build per language (`/en/` and `/es/`), with
no server or backend at runtime. Visitors read it in a browser; search engines read the
prerendered HTML.

## Structure

- `src/app/`: the app. The shell (`app.ts`, routes, prerender configuration), one folder per home
  section (`experience/`, `education/`, `projects/`, `contact/`), the home page (`home/`) and
  shared folders (`layout/`, `i18n/`, `technology/`). What may import what is in
  `.claude/rules/structure/app.md`; the tree is in `CLAUDE.md` ("Project structure").
- `src/locale/`: the translation files (XLIFF), English source and Spanish translation.
- `src/styles.scss`: design tokens and global styles.
- `public/`: static assets served as they are (images, badges, fonts, the forge intro frames and
  footer scene, `theme-init.js`).
- `scripts/`: build-time checks (translations, Content-Security-Policy, hydration), the local
  production server for `npm start`, and the Blender scripts that render the forge intro frames
  and the footer scene (`scripts/forge-intro/`, run by hand; the images are committed to `public/` and their generated lists to `src/app/`).
- `openspec/`: requirements (`specs/`) and the archived changes that shaped them.

## Data flow

- Content lives in the repository as typed data files (`*.data.ts`, an article's body module),
  each visible text in both languages. There is no database or CMS.
- `npm run build` prerenders every route once per locale and writes static files; the browser
  hydrates the page and routes on the client afterwards.
- The visitor's theme and motion choices are kept in `localStorage` (`theme`, `motion`) and read
  before the first paint by `public/theme-init.js`. Nothing else is stored. The site itself sends nothing; the YouTube player
  (below) contacts YouTube only after the visitor presses play.
- Contact is a `mailto:` link: no form and no data collected.

## External services

- Hosting: static file hosting that serves the build and sends the security headers; the
  Content-Security-Policy is defined in `scripts/csp.mjs`.
- GitHub: the repository and CI, through the reusable `modular-forge/ci-web` workflow, which also
  deploys on every push to `main`.
- YouTube (`youtube-nocookie.com`): a project gallery's video player, created only when the
  visitor plays it.
- Links only, never loaded: Google Play, the App Store, LinkedIn and GitHub profiles.
- Fonts and every other asset are self-hosted.

## Decisions

- Static prerender, one build per locale with Angular i18n:
  `openspec/changes/archive/2026-12-01-i18n-localized-builds/`.
- A strict Content-Security-Policy, so no inline scripts, no third-party scripts and no
  incremental hydration: `openspec/changes/archive/2026-12-02-content-security-policy/`.
- Projects and articles are data in the repository, one page per entry:
  `openspec/changes/archive/2026-12-01-projects-section/` and
  `openspec/changes/archive/2026-12-11-project-articles/`.
- The forge identity (palette, fonts, sparks, footer scene):
  `openspec/changes/archive/2026-12-10-forge-redesign/`.
