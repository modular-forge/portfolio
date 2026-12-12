# Spec Delta

## ADDED Requirements

### Requirement: Project eyebrow

Every project card and project detail page SHALL show an eyebrow, in the monospaced label style,
reading the project's kind, its status and each of its platforms, in that order and in the page's
language. Platform names SHALL be shown as they are named by their makers and are not translated.
On a card the eyebrow SHALL follow the "Project" type label.

#### Scenario: Card eyebrow in English

- **WHEN** a visitor reads the Dianto card on `/en/`
- **THEN** its eyebrow reads "Project", then "Mobile app", "In development", "Android" and "iOS"

#### Scenario: Detail eyebrow in Spanish

- **WHEN** a visitor reads `/es/projects/ci-web`
- **THEN** its eyebrow reads "Herramienta de desarrollo", "Publicado" and "GitHub Actions"

#### Scenario: Screen reader

- **WHEN** a screen reader reads a project's eyebrow
- **THEN** it reads the kind, the status and the platforms as words, without reading the visual
  separators between them

### Requirement: Project facts strip

Every project card and project detail page SHALL show, after the summary, a strip of two facts
taken only from the project's data, each with its label in the page's language: "Since" with the
project's date in `YYYY-MM` form, and "Code" reading "Open source" when the project has a public
source code link or "Private" when it has none. The strip SHALL be readable as label and value
pairs by assistive technology.

#### Scenario: Open source project

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** its facts read "Since 2026-11" and "Code Open source"

#### Scenario: Private project in Spanish

- **WHEN** a visitor reads `/es/projects/dianto`
- **THEN** its facts read "Desde 2025-10" and "Código Privado"

#### Scenario: Before scripts run

- **WHEN** a crawler requests `/en/projects/anvil` without running scripts
- **THEN** the response contains the eyebrow and the facts strip

## MODIFIED Requirements

### Requirement: Project card

Each card SHALL show the project's cover, its eyebrow, its name as a level-three heading, its
summary in the page's language, its facts strip, its technologies, a link to its detail page and,
when the project has them, links to its website, its stores and its public source code. The cover
SHALL also lead to the detail page when clicked or tapped, without adding a second link for
assistive technology or a second stop for the keyboard. A link that leaves the site SHALL say where
it goes.

#### Scenario: Card of a project with public code

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** it shows the status "In development", the summary in English, a link to `/en/projects/anvil`
  and a link to its source code on GitHub

#### Scenario: Card of a project without links

- **WHEN** a visitor reads the Dianto card
- **THEN** it shows a link to its detail page and no link to a store, a website or source code

#### Scenario: Click the cover

- **WHEN** a visitor on `/es/` clicks the anvil card's cover
- **THEN** the browser shows `/es/projects/anvil`

#### Scenario: Keyboard and screen reader

- **WHEN** a keyboard user tabs through the anvil card, or a screen reader lists its links
- **THEN** the detail page is reached through one link only, "View project anvil"

### Requirement: Project detail page

Each project SHALL have a detail page at `/en/projects/<slug>` and `/es/projects/<slug>`,
prerendered in both languages. It SHALL show a link back to the projects section, the project's
eyebrow, the name as the only level-one heading, the summary, the facts strip, the cover (or the
media gallery in its place when the project has one), the technologies, the project's links, a
longer description and links to the previous and the next entry in the list, when they exist.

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

#### Scenario: Date and kind

- **WHEN** a visitor reads `/en/projects/dianto`
- **THEN** the kind "Mobile app" is shown in the eyebrow and the date "2025-10" in the facts strip,
  each once

### Requirement: Project entry rules

Every project entry SHALL have a unique lowercase slug among all entries, projects and articles,
made of letters, digits and hyphens, a date in `YYYY-MM` form, every visible text in English and
Spanish, and well-formed links. A published project SHALL have at least one link (website, store or
public source code). A project whose source code is private SHALL have no source code link. Every
project SHALL name at least one platform, each at most once, and SHALL name Android when it has a
Google Play link and iOS when it has an App Store link.

#### Scenario: Entry that breaks a rule

- **WHEN** a contributor adds an entry with a duplicate slug, a date such as `2026-1` or a published
  status and no link
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Private repository

- **WHEN** someone reads the Dianto entry and its pages
- **THEN** there is no link to its source code

#### Scenario: Platforms that break a rule

- **WHEN** a contributor adds a project with no platform, a platform named twice, or a Google Play
  link without Android among its platforms
- **THEN** the project's automated checks fail before the change can be merged
