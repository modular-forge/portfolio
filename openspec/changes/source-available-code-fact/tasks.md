# Tasks

## 1. Data model

- [x] 1.1 Add `ProjectLicence` (`'open-source' | 'source-available'`) and the optional `licence`
      field with its TSDoc to `src/app/projects/project.ts`, and set `licence` in
      `src/app/projects/projects.data.ts`: anvil `open-source`, ci-web and claude-harness
      `source-available`; verify with `npx ng test --include src/app/projects --watch=false`
      (nothing visible changes yet) → angular-dev

## 2. Failing specs

- [x] 2.1 In `src/app/projects/project-facts/project-facts.spec.ts` add a failing test that
      claude-harness reads "Code" "Source available" (anvil stays "Open source", Dianto
      "Private"); in `src/app/projects/projects.data.spec.ts` add the rule that a project has
      `licence` if and only if it has `links.code` (passes with the data of 1.1); verify that only
      the new facts test fails → testing

## 3. Code fact from the licence

- [x] 3.1 In `src/app/projects/project-facts/project-facts.html` show "Open source" for
      `licence: 'open-source'`, a new `i18n` text "Source available" (meaning `project facts`,
      description of the value for a project whose code is public without an open source licence)
      for `'source-available'`, and "Private" without a code link, keeping the existing units' text
      and meaning; update the class TSDoc in `project-facts.ts`; verify with
      `npx ng test --include src/app/projects/project-facts --watch=false` → angular-dev

## 4. Translation and docs

- [x] 4.1 Run `npm run extract-i18n` and translate the new unit in `src/locale/messages.es.xlf` as
      "Código disponible" with `state="translated"`; verify with `npm run i18n:check` → angular-dev
- [x] 4.2 In `CLAUDE.md`, "Projects section", add `licence` (`open-source` | `source-available`,
      required exactly when there is a `code` link) to the project fields and the new rule to the
      list of what `projects.data.spec.ts` checks → docs

## 5. Definition of done

- [x] 5.1 Run `npm run check`, `npm run test:ci` and `npm run build`; all three pass
