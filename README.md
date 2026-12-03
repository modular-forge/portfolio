# modular-forge.dev

Personal portfolio of Jesús García Pérez (modular-forge): who I am, how I have worked on real
cases, my studies and technical background, the products I have built and how to contact me.
Published at **https://modular-forge.dev**, in English (`/en/`) and Spanish (`/es/`).

## Stack

- **Angular 22**: standalone components, signals, zoneless.
- **Static prerender only**: every page is generated at build time, one build per language with
  Angular's built-in i18n. There is no server code at runtime.
- **SCSS** with design tokens in `src/styles.scss`, light and dark themes.
- **Vitest** through `ng test` for unit tests, with coverage thresholds.
- A strict **Content-Security-Policy** (`scripts/csp.mjs`): same-origin scripts only, and frames
  only from `youtube-nocookie.com` for the in-page video player; checked on every build.

## Getting started

Requirements: Node.js 24 (`.nvmrc`) and npm 11.

```bash
npm ci
npm start        # production build served locally at http://localhost:4200/ (both languages)
npm run dev      # dev server with live reload, English only
```

`npm start` serves the build the way the hosting does: `/` redirects to `/es/` or `/en/` by the
browser's language, the language switcher works, and every response carries the site's
Content-Security-Policy.

## Commands

| Command                | What it does                                                                   |
| ---------------------- | ------------------------------------------------------------------------------ |
| `npm run check`        | Formatting, ESLint, Stylelint, dependency and unused-code checks, translations |
| `npm run test:ci`      | Unit tests with coverage thresholds                                            |
| `npm run build`        | Production build in `dist/portfolio/browser/{en,es}/`, then the CSP check      |
| `npm run extract-i18n` | Extract visible texts into `src/locale/messages.es.xlf` for translation        |
| `npm run format`       | Fix formatting                                                                 |

## Project structure

```
src/app/
├── home/          # home page: hero, then the sections below
├── experience/    # real cases, day to day and career
├── education/     # studies, languages and technical background
├── projects/      # project list (projects.data.ts), cards and detail pages
├── contact/       # contact section, address and profile links
├── technology/    # technology names and logos, shared by projects and education
├── layout/        # header, section navigation, footer, theme toggle, external links
└── i18n/          # locales, page metadata, language switcher
openspec/specs/    # what the site must do, one spec per capability
```

## Adding a project

Projects are data, not code. Add an entry to `src/app/projects/projects.data.ts` with its texts in
English and Spanish, its technologies, status and links (website, Google Play, App Store or public
source code). The compiler rejects malformed links, and `projects.data.spec.ts` checks the rest
(unique slug, `YYYY-MM` date, both languages, at least one link for a published project). The
home page card and the detail pages in both languages are generated from it.

## Translations

English is the source language. After changing a visible text, run `npm run extract-i18n` and
translate the new units in `src/locale/messages.es.xlf`; the build fails while any text is missing
a translation.

## How changes are made

Requirements live in `openspec/specs/`; each change goes through an OpenSpec proposal, its
tasks and a pull request. Every push to `main` is checked, built and deployed by CI, which also
verifies that the new version is live.
