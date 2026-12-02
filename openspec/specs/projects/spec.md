# projects Specification

## Purpose
Defines how the site presents the owner's projects: the projects section of the home page, the
detail page of each project, what a visitor sees for a project that does not exist, and the rules
every project entry follows so that adding one is a change to data only.

## Requirements

### Requirement: Projects section on the home page

The home page SHALL include a "Projects" section, reachable at the `#projects` fragment in both
languages, with a level-two heading, a short introduction and one card per listed project, in the
order the list defines. The first projects SHALL be anvil, ci-web and Dianto, in that order.

#### Scenario: Spanish section

- **WHEN** a visitor scrolls past the hero on `/es/`
- **THEN** a section titled "Proyectos" shows three cards, first anvil, then ci-web, then Dianto,
  with every visible text in Spanish

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#projects`
- **THEN** the browser scrolls to the projects section

### Requirement: Project card

Each card SHALL show the project's cover, its status, its name as a level-three heading, its summary
in the page's language, its technologies, a link to its detail page and, when the project has
them, links to its website, its stores and its public source code. A link that leaves the site
SHALL say where it goes.

#### Scenario: Card of a project with public code

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** it shows the status "In development", the summary in English, a link to `/en/projects/anvil`
  and a link to its source code on GitHub

#### Scenario: Card of a project without links

- **WHEN** a visitor reads the Dianto card
- **THEN** it shows a link to its detail page and no link to a store, a website or source code

### Requirement: Project status

Each project SHALL have one status shown with its label in the page's language: published, in
development or archived.

#### Scenario: Labels in Spanish

- **WHEN** a visitor reads the cards on `/es/`
- **THEN** ci-web is labelled "Publicado" and anvil and Dianto are labelled "En desarrollo"

### Requirement: Technologies with logos

Each project SHALL list the technologies it uses, each shown with its name and, when the icon set
has one, a logo in a single colour that follows the current theme. A technology without a logo
SHALL be shown by its name in the same style. The logo SHALL be decorative: the name alone
identifies the technology for assistive technology.

#### Scenario: Logos follow the theme

- **WHEN** a visitor switches between the light and the dark theme
- **THEN** every technology logo takes the text colour of the theme and stays legible

#### Scenario: Screen reader

- **WHEN** a screen reader reads a project's technologies
- **THEN** it announces each technology's name once, with no description of the logo

#### Scenario: Technology without a logo

- **WHEN** a technology has no logo in the icon set, such as SQL Server
- **THEN** it is shown by its name, with the same border and spacing as the others

### Requirement: Cover without a screenshot

A project with no screenshot SHALL show a typographic cover with its name and a short detail of the
project, in the cover's aspect ratio, instead of an empty image area. A project with a screenshot
SHALL show the screenshot with a description in the page's language.

#### Scenario: Typographic cover

- **WHEN** a visitor sees the ci-web card
- **THEN** the cover shows the name "ci-web" and a short detail on the palette's colours, and no
  broken or empty image

### Requirement: Project detail page

Each project SHALL have a detail page at `/en/projects/<slug>` and `/es/projects/<slug>`,
prerendered in both languages. It SHALL show a link back to the projects section, the status, the
date and the kind of project, the name as the only level-one heading, the summary, the cover, the
technologies, the project's links, a longer description and links to the previous and the next
project in the list, when they exist.

#### Scenario: Prerendered page

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the project's name, summary and description in Spanish

#### Scenario: Previous and next

- **WHEN** a visitor on the ci-web detail page follows the link to the next project
- **THEN** the Dianto detail page is shown in the same language

#### Scenario: First project

- **WHEN** a visitor reads the anvil detail page
- **THEN** there is a link to the next project and no link to a previous one

#### Scenario: Back to the list

- **WHEN** a visitor on `/es/projects/dianto` follows the back link
- **THEN** the browser shows the projects section of `/es/`

### Requirement: anvil describes its Claude Code plugin

The anvil detail page SHALL describe its Claude Code plugin as part of the project, not as a
separate project.

#### Scenario: Plugin mentioned

- **WHEN** a visitor reads the anvil detail page
- **THEN** the description explains what the Claude Code plugin does, and the projects list has no
  separate plugin entry

### Requirement: Unknown project

A detail page address with a slug that matches no project SHALL show a "project not found" message
in the page's language with a link to the projects section, and SHALL NOT show another project.

#### Scenario: Mistyped slug

- **WHEN** a visitor opens `/en/projects/anvi`
- **THEN** the page says the project was not found and links to the projects section of `/en/`

### Requirement: Detail page metadata

Each detail page's title and meta description SHALL name the project and summarise it in the page's
language.

#### Scenario: Spanish detail title

- **WHEN** a crawler reads `/es/projects/ci-web`
- **THEN** the title contains "ci-web" and the meta description is the project's Spanish summary

### Requirement: Project entry rules

Every project entry SHALL have a unique lowercase slug made of letters, digits and hyphens, a date
in `YYYY-MM` form, every visible text in English and Spanish, and well-formed links. A published
project SHALL have at least one link (website, store or public source code). A project whose
source code is private SHALL have no source code link.

#### Scenario: Entry that breaks a rule

- **WHEN** a contributor adds an entry with a duplicate slug, a date such as `2026-1` or a published
  status and no link
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Private repository

- **WHEN** someone reads the Dianto entry and its pages
- **THEN** there is no link to its source code

### Requirement: Public facts only

Project texts SHALL describe only what is public: they SHALL NOT name the hosting, the home server,
its network or its addresses.

#### Scenario: ci-web description

- **WHEN** a visitor reads the ci-web detail page
- **THEN** it says the workflow deploys to the owner's own server, and names no server hardware,
  network service, host name or address

### Requirement: Store badges

A project with a Google Play or App Store link SHALL show the store's official badge, in the page's
language, as the link to that store on its card and its detail page. A project without store links
SHALL show no badge.

#### Scenario: Project published in both stores

- **WHEN** a project has Google Play and App Store links and a visitor reads its card on `/es/`
- **THEN** the card shows the Spanish Google Play and App Store badges, each linking to its store
  and announced with the store's name

#### Scenario: Project without store links

- **WHEN** a visitor reads the anvil, ci-web or Dianto card or detail page
- **THEN** no store badge is shown
