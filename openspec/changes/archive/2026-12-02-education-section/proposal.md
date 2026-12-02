# Proposal

## Why

A recruiter checks the owner's degree, languages and technical stack before reading further. The
approved canvas has an "Education" section between the experience and the projects for that; the
CV has the facts.

## What Changes

- Add an "Education" section to the home page, between "Experience" and "Projects", reachable at
  `#education`, with a heading and:
  - **Studies**, most recent first: Bachelor's Degree in Computer Engineering at the Catholic
    University of Murcia (UCAM), 2017–2021; Higher Vocational Degree in Networked Computer Systems
    Administration at IES Las Espeñetas, Orihuela, 2015–2017;
  - **Languages**: Spanish (native) and English (B2);
  - **Technical background**: one sentence ("I work with Angular and TypeScript on the web and
    with Ionic and Capacitor in the apps.") and the CV's technologies grouped by area (front end
    and mobile, back end, data and cloud, generative AI, tools), each with its name and, when one
    exists, its logo, as on the project cards.
- Add "Education" to the header's section navigation, between "Experience" and "Projects".
- Technologies without a logo in the icon set (for example SQL Server or AWS) show their name only.
- The footer of every page adds links to the owner's LinkedIn profile (the one in the CV) and to
  the GitHub organisation `github.com/modular-forge`, next to the contact address.

### Out of scope

- Certifications: the Claude Certified Developer certification is added when it is passed.
- Grades, course details or anything not in the CV.
- Contact (PF-8).

## Capabilities

### New Capabilities

- `education`: the home page's education section: studies, languages and the technical background
  grouped by area, in both languages.

### Modified Capabilities

- `site-shell`: the navigation now links to "Experience", "Education" and "Projects" (its scenario
  listing the existing sections changes), and the footer links to LinkedIn and GitHub.
- `projects`: a technology may have no logo; it is then shown by name only (the "Technologies with
  logos" requirement allows it).

## Impact

- Code: new `src/app/education/` (data and section), the technology list and badge move from
  `src/app/projects/` to a shared folder (`src/app/technology/`) because two sections use them, new
  technologies and logos, `SECTION_LINKS`, `Home`, the footer and `src/app/contact/contact.ts`
  (profile links), `src/locale/messages.es.xlf`.
- Assets: more Simple Icons path data at the same pinned version (16.38.1, CC0 1.0).
- Dependencies: none. Hosting and CI: no changes.
