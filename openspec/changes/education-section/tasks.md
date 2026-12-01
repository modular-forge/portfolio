# Tasks

## 1. Shared technologies

- [ ] 1.1 Move `technology.ts` (with `TechnologyId`) and `technology-badge/` to `src/app/technology/`, update imports, make the logo optional, and add a badge spec case for a technology without a logo (name shown, no `svg`); verify the projects and badge specs pass
- [ ] 1.2 Add the CV's technologies to `technology.ts`, with Simple Icons 16.38.1 path data where it exists (copied unchanged); verify by comparing each path with the downloaded file

## 2. Education data and section

- [ ] 2.1 Add the education types and `education.data.spec.ts` first (both languages in every text, studies most recent first, groups in the order front end and mobile, back end, data and cloud, generative AI, tools, each non-empty and without repeats), then `education.data.ts` from the CV only; show the texts to the owner and verify the spec passes
- [ ] 2.2 Add `EducationSection` with a spec first (`h2` "Education", `id="education"`, studies `ol` with `<time>` years, languages, summary with its strong parts, groups with `h4` and badges in order) and its styles; verify the spec passes
- [ ] 2.3 Place it in `Home` between experience and projects, add `education` to `SECTION_LINKS` between them, update the home and header specs, extract and translate; verify they pass

- [ ] 2.4 Add `LINKEDIN_URL` and `GITHUB_URL` to `contact.ts` and the two links to `SiteFooter` with spec-first tests (names, `href`s, order after the address); verify they pass

## 3. Verification

- [ ] 3.1 Owner's browser check with `npm start` on `/es/` and `/en/` at 320, 390, 768 and 1440 px in both themes: section order, navigation with three links (and on phones in the menu), footer links to LinkedIn and GitHub, logos legible and technologies without logo aligned, no horizontal scroll
- [ ] 3.2 Update CLAUDE.md (structure: `technology/`, `education/`) and run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK, archive the change, close PF-6.
