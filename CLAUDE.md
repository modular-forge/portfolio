<!--
Adapted from the web-angular template of modular-forge/claude-harness (see .claude/template.json).
Target: under 200 lines. HTML comments like this one are not sent to Claude.
-->

# Portfolio — modular-forge.dev

Personal portfolio of modular-forge: who I am, the products and apps I have built (with links to
their website, Google Play and App Store) and a way to contact me for information or job offers.
Published at https://modular-forge.dev.

## Ground rules

- Talk to the user in Spanish. Everything written to the repository is in English: code,
  identifiers, comments, docs, `.claude/` files, OpenSpec proposals and specs, and commit messages
  (Conventional Commits as described in "Commits and review").
- Text shown to visitors is in English and Spanish: Angular built-in i18n, one prerendered build
  per locale under `/en/` and `/es/` (`en` is the source, `es` is translated). Never hard-code
  visible copy in one language only. Working rules: `.claude/rules/i18n.md`.
- Commit, push and merge only as "Commits and review" describes, each after the user's OK. Never
  force-push, push to `main`, rebase, tag or rewrite history.
- **Public repository:** everything committed is public. No secrets, tokens, personal data,
  internal hostnames or IPs, personal absolute paths or details of the home server in code, docs
  or commit messages.
- Never invent APIs, versions or options. Check the installed version (`package.json`) and the
  docs (Angular CLI MCP, `angular-developer` skill) first.
- Browser support: this project's Baseline target is Baseline Widely available. Before writing
  HTML, CSS or client-side JS, look the pattern up with the `modern-web-guidance` skill, retrieving
  one guide at a time, and apply its fallbacks for anything outside the target.
- Ask before: adding or upgrading a dependency, changing CI or deployment files, deleting files
  you did not create, or touching anything outside this repository.
- Never open `src/environments/` and never edit `src/app/app.config*.ts` (settings deny it; the
  config may be read, for reviews). If a change needs them, say what to change and let the user
  do it.
- Dependencies: never a version under 7 days old, never `@latest`, exact versions for new
  tooling; never `npm audit fix --force` (it downgrades `@angular/build`); major versions are
  done by the user with `ng update`; on `ESTRICTALLOWSCRIPTS`, stop and tell the user. The rest
  is in `.claude/rules/security/dependencies.md`.

## Stack

| Layer      | Technology                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework  | Angular 22.2 (standalone, signals, zoneless)                                                                                                                                         |
| Rendering  | Static prerender only: `outputMode: "static"`, `RenderMode.Prerender` for every route. `@angular/ssr` runs at build time; no server at runtime                                       |
| Styles     | SCSS; design tokens in `src/styles.scss`. The visual design comes from Claude Design                                                                                                 |
| i18n       | Angular built-in i18n (`@angular/localize`), `sourceLocale` `en`, Spanish translation in `src/locale/messages.es.xlf` (XLIFF 1.2), extraction and merge with `ng-extract-i18n-merge` |
| Unit tests | Vitest through `ng test` (`@angular/build:unit-test`), 80 % global coverage thresholds in `angular.json`                                                                             |
| Node / npm | Node 24 (`.nvmrc`), npm 11.19.1 (`packageManager`)                                                                                                                                   |
| CI/deploy  | `.github/workflows/ci.yml` calls the reusable workflow `modular-forge/ci-web` (pinned by SHA): checks and build on every PR and push; deploy on push to `main`                       |

## Commands

```bash
npm start              # production build served like the hosting: /en/, /es/, language switcher works (localhost only)
npm run dev            # dev server with live reload, English only at / (never add --host)
npm run check          # format:check + lint + lint:styles + deps:validate + knip + i18n:check (pre-push hook)
npm run test:ci        # unit tests with coverage thresholds
npm run build          # production build (prerender): dist/portfolio/browser/en/ and .../es/; runs i18n:check first
npm run i18n:check     # fails on a translation unit without a usable <target>
npm run csp            # print the Content-Security-Policy (the deploy checks the served header against it)
npm run extract-i18n   # extract texts and merge them into src/locale/messages.es.xlf
npm run format         # fix formatting
npx ng test --include <path/to/file.spec.ts> --watch=false   # one spec file
npx ng generate <schematic> <name>                           # components, services…
```

## Definition of done

A task is finished only when you have run these and they pass. Quote the real result in your
summary:

1. `npm run check`
2. `npm run test:ci`
3. `npm run build`

After every edit a hook formats the file with Prettier and lints it (ESLint for
`src/**/*.{ts,html}`, Stylelint for `src/**/*.scss`). Fix what it reports before moving on.
Never disable rules, add `eslint-disable` / `stylelint-disable` comments, lower coverage
thresholds or skip tests without asking.

## Workflow

Forge flow: anvil tracks the work, OpenSpec holds the decisions.

- **anvil** (`anvil` CLI, `anvil@anvil-hq` plugin) only tracks: priority, status, blockers and
  the journal that carries one session into the next. The session starts with its briefing.
- **OpenSpec** holds what the project decided: current requirements and business rules
  (`openspec/specs/`), why a change is made (`proposal.md`), technical decisions (`design.md`)
  and implementation tasks (`tasks.md`). A decision made in a session is written there; the
  journal only mentions it.

Every request goes through these steps:

1. **Focus.** Tie the request to an anvil item. If it is not trivial and has no item, say it is
   off-priority and offer to note it in the inbox and go back to the focus, unless the user
   decides to switch.
2. **Explore** read-only and resolve doubts before changing anything (`/opsx:explore` if needed).
3. **Classify** and say the level in one line, with the signal that decided it; the user may
   change it. Take the lowest level whose signals all hold:
   - **Trivial:** no change of behaviour (typo, copy, formatting, a dependency bump). Implement
     directly.
   - **Small:** changes behaviour, but one agent's area covers it, it touches about three files
     (specs aside) and adds no route, public API, data model, dependency or business rule. Plan
     in one paragraph, the user's OK, then that agent implements it, test first if there is
     logic. No OpenSpec change; if it outgrows these signals, stop and propose Normal.
   - **Normal:** a bounded feature. `/opsx:propose` (proposal, delta, tasks; `design.md` only for
     a technical decision) → the user reviews → `/opsx:apply` test first → `/opsx:archive`.
   - **Risky:** exposed to the Internet, authentication, personal data. Normal plus
     `/opsx:explore`, `design.md`, a full review, `/opsx:verify` and the `code-reviewer` agent.

   Trivial or Small that changes what a spec in `openspec/specs/` describes (what the visitor
   sees, for example): update the spec.

4. **Track.** The item goes to doing and names the OpenSpec change, if there is one. One item
   per change: its steps are the phases only, the tasks stay in `tasks.md`.
5. **Implement** task by task, each one through the review loop in "Commits and review". Normal
   and Risky: you orchestrate, and each task goes to the agent `tasks.md` names (the rules are in
   `openspec/config.yaml`). Check each anvil step when it is completed; if something blocks, set
   the item to blocked with the reason.
6. **Close with proof:** the definition-of-done commands, the PR and the change archived, if
   any. The item goes to done only when the user confirms the merge.
7. **End of session:** the user runs `/anvil:wrap-up`, which checks the items against what was
   done and writes the journal note.

Without asking you may move an item to doing or blocked and check steps. Always ask before
creating an item, closing one (done or cancelled) or skipping a step. Change items only with the
`anvil` CLI, never by editing its files.

## Commits and review

Work on a branch, never on `main`. One logical change per commit, usually one OpenSpec task.

Review loop, for every task (or every group of OpenSpec tasks run in parallel):

1. Finish the task and run the definition of done. You run it in the main session, after the
   agents return (Small, Normal and Risky alike): agents run only checks scoped to their files.
2. Read your own diff for debug code, TODOs and unrelated changes, then run the `code-reviewer`
   agent and fix what it finds.
3. Stop. Summarise what changed, the real check results and what the user should look at. The
   user reviews locally (`git diff`).
4. Commit only after the user's OK. If they ask for changes, apply them and go back to step 1.

Commit message: Conventional Commits with the type's emoji in front, imperative subject under
72 characters (aim for 50) with no final period, a body that explains why when it is not obvious,
and the anvil item as a trailer:

```
✨ feat(contact): validate email after first blur

Errors shown while typing felt hostile; they now appear once the field loses focus.

Refs: <ITEM-ID>
```

| Type       | Emoji | For                         |
| ---------- | ----- | --------------------------- |
| `feat`     | ✨    | New feature                 |
| `fix`      | 🐛    | Bug fix                     |
| `docs`     | 📝    | Documentation only          |
| `style`    | 🎨    | Formatting, no logic change |
| `refactor` | ♻️    | Restructure, same behaviour |
| `perf`     | ⚡️    | Performance                 |
| `test`     | ✅    | Tests                       |
| `build`    | 📦️    | Build system, dependencies  |
| `ci`       | 👷    | CI                          |
| `chore`    | 🔧    | Maintenance, configuration  |
| `revert`   | ⏪️    | Revert a commit             |

A breaking change adds `!` after the type or scope and a `BREAKING CHANGE:` footer. Use the
Unicode emoji, never `:shortcodes:`.

Pull request and merge, once the user says the cycle is fine:

1. Normal and Risky: `/opsx:archive` on the branch, so the specs change in the same PR. Check
   every commit subject (`git log main..HEAD --format=%s`) against the format above and fix any
   before going on.
2. `git push -u origin HEAD` (the `pre-push` hook blocks `main` and runs `npm run check`).
3. `gh pr create`: title in the commit format (it becomes the merge commit message); body with
   the anvil item, the OpenSpec change, a short summary and the definition-of-done results.
4. Ask to merge with `gh pr merge <number> --merge`. The permission prompt is the user's final
   approval; never use `--admin`, `--squash` or `--rebase`.
5. After the merge: `git switch main && git pull`, and propose closing the item with the PR as
   evidence.

## Project structure

What may import what: `.claude/rules/structure/app.md`.

```
src/
├── main.ts, main.server.ts        # browser and prerender entry points
├── styles.scss                    # global styles and design tokens
├── locale/                        # XLIFF: messages.xlf (English, generated), messages.es.xlf
└── app/
    ├── app.ts / app.html / app.scss   # shell: header, main, footer
    ├── app.config.ts, app.config.server.ts
    ├── app.routes.ts                  # client routes (lazy); data.title/description per page
    ├── app.routes.server.ts           # prerender configuration
    ├── layout/                        # site header, section navigation, site footer, theme toggle
    ├── home/                          # home page (hero, then the sections)
    ├── experience/                    # experience data and home section
    ├── education/                     # education data and home section
    ├── technology/                    # technology names, logos (Simple Icons) and badge
    ├── i18n/                          # locales, page metadata, language switcher
    ├── contact/                       # contact address, mailto helper, LinkedIn and GitHub links
    └── projects/                      # entries (projects and articles), home section, detail page
public/                            # static assets copied as they are (project images in public/projects/)
├── theme-init.js                  # applies the stored theme before the first paint (loaded in <head>)
├── badges/                        # official Google Play and App Store badges (en, es)
└── portrait/                      # home page portrait (WebP, no metadata)
scripts/
├── check-translations.mjs         # i18n:check: fails on untranslated units
├── serve-dist.mjs                 # npm start: serves the production build on localhost, with the CSP
├── csp.mjs                        # the site's Content-Security-Policy (single source)
├── check-csp.mjs                  # postbuild: fails on pages that would break under the CSP
└── check-hydration.mjs            # postbuild: fails on prerendered pages that would not hydrate
```

## Agents

OpenSpec tasks and Small changes pick their agent from this table. Model and effort follow the
agent's purpose: analysis or finding bugs `opus`/`high`, implementing `sonnet`/`medium`, docs
`haiku`/`low`. A task may raise them (`openspec/config.yaml`).

| Agent           | Model, effort    | Use it for                                                             |
| --------------- | ---------------- | ---------------------------------------------------------------------- |
| `angular-dev`   | `sonnet`, medium | Components, templates, services, routing, signals, data files          |
| `ux-ui`         | `sonnet`, medium | Layout, SCSS, design tokens, responsive and visual checks in a browser |
| `testing`       | `sonnet`, medium | Unit tests and coverage gaps; can write the spec first                 |
| `code-reviewer` | `opus`, high     | Read-only review of the current changes before commit, push or PR      |
| `docs`          | `haiku`, low     | README, CLAUDE.md, `.claude/` files, TSDoc                             |

## Project specifics

### Home sections

- Each section of the home page (experience, education, projects and contact) is a
  component placed in `Home` in page order, whose `<section>` has an `id`, `aria-labelledby` its
  `h2` and the global classes `.home-section`, `.section-heading` and `.section-intro`
  (`styles.scss`). Its texts live in a typed data file in both languages.
- A new section adds its entry to `SECTION_LINKS` (`src/app/layout/section-nav/section-links.ts`);
  the header navigation links only to the sections listed there, and its spec checks each one
  exists on the home page, in order.

### Projects section

- Content lives in the repository, not in a database or CMS: `src/app/projects/projects.data.ts`,
  `ENTRIES`, a typed list of `Entry` (`entry.ts`) in display order. An entry is a `Project`
  (`project.ts`) or an `Article` (`article.ts`), told apart by `type`; narrow on `entry.type` (or
  `isProject`), never on the presence of a field. Adding a product must be a PR that only changes
  data (and images); adding an article also adds its body module. Texts describe only public
  facts: nothing about the hosting or the home server.
- Project fields: `type: 'project'`, `slug`, `name`, `summary`, `description` (paragraphs),
  `technologies` (ids with a name and, when Simple Icons has one, a logo in
  `src/app/technology/technology.ts`), `status`
  (`published` | `in-development` | `archived`), `kind` (`mobile-app` | `web-app` |
  `developer-tool`), `platforms` (display order, at least one, none twice: `android` | `ios` |
  `web` | `cli` | `github-actions` | `claude-code`; `android` with a Google Play link, `ios` with an
  App Store link; product names, not translated), `date` (`YYYY-MM`), `cover` and `links`: `web`
  (`https://…`), `android` (`https://play.google.com/store/apps/details?id=…`), `ios`
  (`https://apps.apple.com/…`) and `code` (`https://github.com/…`, public repositories only).
  Link formats are TypeScript template literal types, so a malformed link fails to compile. If a
  product gets a web version of the app at another address, add `webApp`.
- `cover` is `{ detail }` (a typographic cover: the name, or an article's title, plus a short
  detail such as a command) or
  `{ image, alt, width, height }` for a screenshot under `public/projects/`.
- Optional `gallery` (detail page only, in place of the cover): up to nine `screenshots` and an
  optional `video`. Each screenshot and the video's `thumbnail` are
  `{ image, alt, width, height }` with a `.webp` image. The video's `url` is a YouTube link
  (`https://youtu.be/…`): it is linked, never embedded. By convention the images live in
  `public/projects/<slug>/` and the screenshots are the dark-theme captures. Every gallery image,
  the video thumbnail too, has three committed WebP widths: the full file plus `-960` and `-320`
  beside it (`01-home.webp`, `01-home-960.webp`, `01-home-320.webp`, see `gallery.ts`), resized
  once by hand (no build step). The data names only the full file.
- Article fields: `type: 'article'`, `slug` (unique among all entries), `title` and `summary`
  (both `{ en, es }`: unlike a project's name, a title is translated), `date` (`YYYY-MM`),
  `technologies`, `cover` (as a project's) and `body`. The list holds only the card fields: the
  body lives in its own module, `src/app/projects/articles/<slug>.article.ts`, which exports
  `SECTIONS`. `body` loads it with a dynamic `import()`, so the bundler keeps it in its own chunk,
  out of the home page.
- An article's body is a list of sections, each a `heading` and its `blocks`: `paragraph`
  (`text`), `list` (`items`), `figure` (`image`, a `GalleryImage`, and `caption`) or `code` (`code`,
  shown as written and not translated, and an optional translated `label`). Texts are plain
  `{ en, es }` strings, to be rendered with interpolation: no Markdown, no HTML, no `innerHTML`.
  Figure images follow the gallery convention: WebP under `public/projects/<slug>/` in the three
  widths.
- Visible text fields (`summary`, `description`, `alt`, and an article's `title` and body texts)
  are `{ en, es }` (`.claude/rules/i18n.md`),
  read with `injectLocalized()`; status and kind labels are `$localize` texts in
  `project-labels.ts`.
- Home section (`ProjectsSection`): `ProjectsCarousel` shows every entry, a `ProjectCard` for a
  project and an `ArticleCard` for an article. Each card starts with its type label ("Project" or
  "Article", `typeLabel()` in `project-labels.ts`). A project's card shows that label inside its
  eyebrow (`ProjectEyebrow`, through its optional `type` input), followed by kind, status and
  platforms, then a facts strip (`ProjectFacts`: since, code). An article's card adds its date.
  The carousel announces where it rests by type ("Project 2 of 4", "Article 4 of 4").
- One page per entry at `projects/<slug>` (`EntryPage`): `ProjectDetail` for a project (eyebrow and
  facts strip as on the card), `ArticleDetail` for an article. Both end with `EntryPager`: the
  previous and next entries of `ENTRIES`, each link saying whether it leads to a project or an
  article ("Next article: …").
  `/en/projects/<slug>` and `/es/projects/<slug>` are prerendered in their locale build with
  `getPrerenderParams` and `fallback: PrerenderFallback.Client`; resolvers (`entry.resolvers.ts`)
  give the page its entry, an article's body (awaited, so the prerendered HTML holds it), title and
  description, and an unknown slug shows a client-side "not found" with `noindex`.
- `projects.data.spec.ts` checks: the order, unique and valid slugs across all entries, `date` as
  `YYYY-MM`, both languages in every text, at least one of `web`, `android`, `ios` or `code` in
  every `published` project, platforms (at least one, none twice, `android` and `ios` with their
  store links), at most nine screenshots per gallery and every gallery image present in its three
  widths. For articles it loads each body and checks that every section has blocks,
  every list has items, every code block has code, every text is in both languages and every
  figure is a WebP present in its three widths.
- Technology logos: Simple Icons path data at a pinned version (CC0), drawn in the text colour; a
  new technology adds its entry to `technology.ts` with the same version, or only its name when
  the icon set has no logo. Projects and the education section share the list and the badge.
- Google Play and App Store badges: the official artwork in each language (`public/badges/`),
  following their usage guidelines, shown only for a project with a store link.
- Dianto and cash-flow are private repositories: never a `code` link for them.

### Contact

- A `mailto:` link, no form and no backend. Address `contacto@modular-forge.dev`, shown as the
  link text so it can be copied, with the subject pre-filled through `encodeURIComponent`. Address,
  subject (`CONTACT_MAILTO`) and the LinkedIn and GitHub profile links live in
  `src/app/contact/contact.ts`, used by the footer and the contact section (`ContactSection`, the
  last home section). Never a phone number, postal address or personal email.

### Hosting constraints

- Static files only. Each locale folder has its own `index.csr.html`, the client-side fallback for
  routes that are not prerendered, so every route must also work client-side in both locales.
- The server sets the security headers. The Content-Security-Policy is defined once in
  `scripts/csp.mjs`: the hosting must send exactly that value (the deploy checks the served header
  against `npm run csp`), and `npm start` sends it so pages are checked under it locally. Pages must
  have no executable inline `<script>` and no inline event handlers, and load scripts, styles, fonts and images only from the site's origin (inline styles
  are allowed). The only other origin is a frame from `https://www.youtube-nocookie.com`: the
  gallery's video player, created only when the visitor plays it. `npm run build` fails otherwise
  (`scripts/check-csp.mjs`, run as `postbuild`). That is why incremental hydration and critical-CSS
  inlining are off. Ask before adding third-party scripts, web fonts from other origins or
  trackers, or before changing the policy.
- CI writes `version.json` into the build output to check each deployment: never create
  `public/version.json`.
- The installed Vite has advisories that affect only the dev server (fixed when Angular ships
  Vite ≥ 8.3.3): keep `npm run dev` on localhost.

### Session notes

- Not kept in this public repository: the journal between sessions lives in anvil, so do not
  create `docs/context/`. Decisions are recorded in OpenSpec (`openspec/changes/archive/`).
