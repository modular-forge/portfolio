# Tasks

Each `## N.` group runs its tasks at the same time; no two tasks in a group share a file. Component
APIs are fixed in design.md §3 and §4, so specs and code can be written in parallel.

## 1. Failing specs for the data

- [x] 1.1 In `src/app/projects/projects.data.spec.ts`, add the platform rules of the "Project entry
      rules" requirement: every project has at least one platform, none twice, Android when it has
      a Google Play link and iOS when it has an App Store link; and the expected platforms of anvil
      (`cli`, `claude-code`), ci-web (`github-actions`) and Dianto (`android`, `ios`). Verify with
      `npx ng test --include src/app/projects/projects.data.spec.ts --watch=false` that only the
      new cases fail, because `platforms` does not exist yet → testing
- [x] 1.2 In `src/app/projects/project-labels.spec.ts`, add cases for `platformLabel()`: Android,
      iOS, Web, CLI, GitHub Actions and Claude Code (design.md §2). Verify with
      `npx ng test --include src/app/projects/project-labels.spec.ts --watch=false` that only the
      new cases fail → testing

## 2. Data, docs and component specs

- [x] 2.1 Add `ProjectPlatform` and the required `platforms` field to
      `src/app/projects/project.ts`, the platforms of anvil, ci-web and Dianto to
      `src/app/projects/projects.data.ts`, and `platformLabel()` to
      `src/app/projects/project-labels.ts` (design.md §1 and §2). Verify that the specs of 1.1 and
      1.2 pass with `npx ng test --include` on both files → angular-dev
- [x] 2.2 In `CLAUDE.md` ("Projects section", project fields), add `platforms` with its values and
      its rules (at least one, no repeats, Android or iOS with a store link). Verify it matches
      design.md §1 → docs
- [x] 2.3 Write `src/app/projects/project-eyebrow/project-eyebrow.spec.ts` for the API of design.md
      §3: the optional `type` input first; then kind, status and platforms in order for Dianto and ci-web;
      `status` and `published` classes; one `aria-hidden` separator between items and none at
      either end. Verify with `npx ng test --include` on the file that it fails only because the
      component does not exist yet → testing
- [x] 2.4 Write `src/app/projects/project-facts/project-facts.spec.ts` for the API of design.md §4:
      a `dl` with two groups; "Since" with the date; "Code" with "Open source" for anvil and
      "Private" for Dianto. Verify with `npx ng test --include` on the file that it fails only
      because the component does not exist yet → testing

## 3. Components and page specs

- [x] 3.1 Create `ProjectEyebrow` in `src/app/projects/project-eyebrow/` (`project-eyebrow.ts`,
      `.html` and an empty `.scss`) as design.md §3 describes. Verify that 2.3 passes with
      `npx ng test --include` on its spec → angular-dev
- [x] 3.2 Create `ProjectFacts` in `src/app/projects/project-facts/` (`project-facts.ts`, `.html`
      and an empty `.scss`) as design.md §4 describes, with `i18n` meanings and descriptions on
      every text. Verify that 2.4 passes with `npx ng test --include` on its spec → angular-dev
- [x] 3.3 In `src/app/projects/project-card/project-card.spec.ts`, expect the eyebrow (the "Project"
      tag first, then kind, status and platforms) and the facts strip after the summary, for anvil
      and Dianto. Verify with `npx ng test --include` on the file that only the new cases fail →
      testing
- [x] 3.4 In `src/app/projects/project-detail/project-detail.spec.ts`, expect the eyebrow above the
      `h1`, the facts strip after the summary, no old meta row, and the date and kind each shown
      once (the "Date and kind" scenario). Verify with `npx ng test --include` on the file that
      only the new cases fail → testing

## 4. Wire the card and the detail page

- [x] 4.1 In `src/app/projects/project-card/project-card.ts` and `.html`, replace `<p class="meta">`
      with `<app-project-eyebrow [type]>` and add `<app-project-facts>` after the
      summary (design.md §5). Verify that 3.3 passes with `npx ng test --include` on the card spec
      → angular-dev
- [x] 4.2 In `src/app/projects/project-detail/project-detail.ts` and `.html`, replace the meta row
      with `<app-project-eyebrow>`, add `<app-project-facts>` after the summary and drop the
      `status` and `kind` computeds (design.md §5). Verify that 3.4 passes with
      `npx ng test --include` on the detail spec → angular-dev

## 5. Translations

- [x] 5.1 Run `npm run extract-i18n` and give the new units their Spanish targets in
      `src/locale/messages.es.xlf`: "Desde", "Código", "Código abierto", "Privado". Verify with
      `npm run i18n:check` → angular-dev

## 6. Styles and browser check

- [x] 6.1 Style the eyebrow and the facts strip in `project-eyebrow.scss` and `project-facts.scss`
      with the existing tokens (mono label style, eyebrow colour), and remove the now unused `.meta`
      and `.status` rules from `project-card.scss` and `project-detail.scss`, keeping the card's
      `.type` tag. With `npm start`, check the card and the detail page of anvil, ci-web and Dianto
      at 320, 375, 768 and 1280 px, in both themes and both locales, plus keyboard focus. Compare
      CLS with `main` (IN-3 already shifts the header) and report only a regression. A separator
      (`.separator`) never starts or ends a line on its own. Rename the detail page's body column
      `.facts` (Technologies and Links) to `.aside`, so it is not confused with the facts strip.
      Record the result for the PR → ux-ui

## 7. Definition of done

- [x] 7.1 In the main session (no agent): `npm run check`, `npm run test:ci` and `npm run build`
      all pass.

## Workflow follow-up

- After each group: the review loop in CLAUDE.md (`code-reviewer`, then the user's OK and one
  commit per task).
- Record for CH-9 (PF-28 step 4): parallel `ng test` runs in groups 1 to 3, whether the path rules
  reached the subagents, and the cost of `code-reviewer` on opus.
- `/opsx:archive` on the branch before the PR.
