# Proposal

## Why

The home page promises "how I've worked on real cases", and a recruiter hiring an employed
developer wants to see exactly that: real problems the owner solved at work and what the job looks
like day to day. The approved canvas has an "Experience" section for it. With two sections on the
home page, the header also needs the section navigation that `home-page` left out.

## What Changes

- Add an "Experience" section to the home page, above "Projects", reachable at `#experience`:
  - a heading and an introduction ("Real cases: the context, the problem, what I did and the
    result.");
  - two real cases from the owner's current job (NTT DATA, for a client in the occupational health
    sector, unnamed), each with context, problem, what the owner did and the result:
    1. **End-to-end expense compensation**: a manual process that slowed customer support and
       caused incidents, automated from planning to .NET backend and Angular frontend, including
       the compensation rules for own-vehicle travel, in apps with more than 43,000 downloads;
    2. **Critical version upgrade on arrival**: the project no longer built and the apps could not
       be published; the owner migrated the Android APIs and Cordova platforms and resolved the
       outdated libraries, and both apps were published again;
  - "Day to day": what the owner is responsible for: maintaining the two mobile apps alone, team
    work on large features, helping colleagues with mobile questions, scoping tasks across
    frontend, backend, database and batch, planning zero-downtime releases, critical incidents,
    tests and store releases, and the AI-assisted workflow brought to the team;
  - a timeline: full-stack developer at NTT DATA (2023 to now), front-end developer at NTT DATA
    (2023), full-stack developer at CETEM (2021 to 2022).
- Add the header's section navigation: links to "Experience" and "Projects" on wide screens, and a
  menu button on phones that opens the same links and the theme toggle. Each future section adds
  its link.
- The home introduction links "how I've worked on real cases" to the new section.

### Out of scope

- Education (PF-6) and contact (PF-8) sections and their navigation links.
- Highlighting the section currently on screen in the navigation.
- Figures for the expense compensation result: none is public, so the result is described in
  words.
- The client's name, internal systems or anything beyond what the owner's CV states.
- The section number tags of the canvas ("01"); they wait until all sections exist.

## Capabilities

### New Capabilities

- `experience`: the home page's experience section: real cases with context, problem, action and
  result, the day-to-day responsibilities and the career timeline, in both languages.

### Modified Capabilities

- `site-shell`: the header gains the section navigation (inline on wide screens, a menu on phones
  that also holds the theme toggle) and links only to sections that exist.
- `home-page`: the introduction links to the experience section too.

## Impact

- Code: new `src/app/experience/` (data, section component), a navigation component in
  `src/app/layout/`, the header template and styles, the home template, `src/locale/messages.es.xlf`.
- Dependencies: none. The phone menu is a button that shows and hides the list (Angular state);
  the Popover API is outside the project's Baseline target and its polyfill would be a dependency.
- Hosting and CI: no changes.
- Privacy: only what the owner's CV states; the client stays unnamed.
