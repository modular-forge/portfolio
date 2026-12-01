# Tasks

## 1. Experience data

- [x] 1.1 Add the experience types (`src/app/experience/experience.ts`) and `experience.data.spec.ts` first (both languages non-empty in every text, two cases in order, client described as occupational health in both languages, positions most recent first with `to` after `from`); verify it fails without data
- [x] 1.2 Add `experience.data.ts` with the two cases, the day-to-day items and the three positions, drafted from design.md decision 4 and the owner's CV only; show the texts to the owner and verify the data spec passes

## 2. Experience section

- [x] 2.1 Move the section pattern (top rule, heading | intro grid, intro text) from `ProjectsSection` to global classes in `styles.scss` and switch `ProjectsSection` to them; verify its spec still passes and Stylelint is clean
- [x] 2.2 Add `ExperienceSection` with a spec first (`h2` "Experience", `id="experience"`, introduction, two `article`s with `h3` and a `dl` of Context / Problem / What I did / Result, "Day to day" list, timeline `ol` of three positions most recent first with years in `<time>`) and its styles from the design notes (four columns on desktop, one on phones); verify the spec passes
- [x] 2.3 Place the section in `Home` between the hero and the projects; link "how I've worked on real cases" in the introduction to `#experience`; extract and translate; verify the home spec passes

## 3. Section navigation

- [x] 3.1 Add `SECTION_LINKS` with a spec checking that every fragment is an `id` on the rendered home page, in page order
- [x] 3.2 Add `SectionNav` with a spec first (named `nav`, links to `/#experience` and `/#projects`, menu button with `aria-expanded`/`aria-controls` toggling the list, Escape closes and returns focus to the button, following a link closes the menu, theme toggle inside the list) and its styles (panel below `48rem`, inline row from `48rem`, 44 px targets, list visible without `html.js`); verify the spec passes
- [x] 3.3 Put `SectionNav` in `SiteHeader` (brand, navigation, language switcher; theme toggle now inside the navigation); update the header and app specs; extract and translate; verify they pass
- [x] 3.4 Owner's browser check with `npm start` on `/es/` and `/en/` at 320, 390, 768 and 1440 px in both themes: header on one row, menu opens and closes (button, link, Escape) with keyboard and pointer, section links work from a project page, experience section readable, no horizontal scroll

## 4. Docs and verification

- [ ] 4.1 Update CLAUDE.md's project structure (`experience/`, `layout/section-nav/`) and `.claude/rules` if a rule changes; verify `npm run format:check` passes
- [ ] 4.2 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- PR, merge after the owner's OK, archive the change, close PF-5.
