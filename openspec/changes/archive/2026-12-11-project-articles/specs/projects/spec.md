## MODIFIED Requirements

### Requirement: Projects section on the home page

The home page SHALL include a "Projects" section, reachable at the `#projects` fragment in both
languages, with a level-two heading, a short introduction and one card per listed entry, project or
article, in the order the list defines, laid out in a single horizontal row that scrolls sideways.
The first projects SHALL be anvil, ci-web and Dianto, in that order, and the article about the forge
redesign SHALL come after them, last.

#### Scenario: Spanish section

- **WHEN** a visitor scrolls past the hero on `/es/`
- **THEN** a section titled "Proyectos" shows four cards, first anvil, then ci-web, then Dianto, then
  the article, with every visible text in Spanish

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#projects`
- **THEN** the browser scrolls to the projects section

#### Scenario: More projects do not make the section taller

- **WHEN** the list has more projects than fit across the screen
- **THEN** the extra cards continue the same row to the right and the section keeps the height of
  one row

### Requirement: Slide positions for assistive technology

The row SHALL be announced as a carousel of projects, and each card as a slide with its position
in the list ("2 of 4" in English, "2 de 4" in Spanish). When the row comes to rest on a different
card after the visitor scrolls or uses the controls, the new position SHALL be announced politely,
naming whether that card is a project or an article, and nothing SHALL be announced when the page
loads.

#### Scenario: Slide label

- **WHEN** a screen reader reaches the ci-web card on `/en/`
- **THEN** it is announced as slide "2 of 4"

#### Scenario: Position after moving

- **WHEN** a screen reader user on `/es/` presses "Siguiente" with the first card in place on a
  phone
- **THEN** the new position, project 2 of 4, is announced in Spanish once the row stops

#### Scenario: Resting on the article

- **WHEN** the row comes to rest on the article's card on `/en/`
- **THEN** "Article 4 of 4" is announced

#### Scenario: Page load

- **WHEN** the home page loads
- **THEN** no position is announced

### Requirement: Project detail page

Each project SHALL have a detail page at `/en/projects/<slug>` and `/es/projects/<slug>`,
prerendered in both languages. It SHALL show a link back to the projects section, the status, the
date and the kind of project, the name as the only level-one heading, the summary, the cover (or
the media gallery in its place when the project has one), the technologies, the project's links, a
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

### Requirement: Detail page metadata

Each detail page's title and meta description SHALL name the project or the article, by its name or
its title, and summarise it in the page's language.

#### Scenario: Spanish detail title

- **WHEN** a crawler reads `/es/projects/ci-web`
- **THEN** the title contains "ci-web" and the meta description is the project's Spanish summary

#### Scenario: Article title

- **WHEN** a crawler reads an article's page on `/es/`
- **THEN** the title contains the article's Spanish title and the meta description is its Spanish
  summary

### Requirement: Project entry rules

Every project entry SHALL have a unique lowercase slug among all entries, projects and articles,
made of letters, digits and hyphens, a date in `YYYY-MM` form, every visible text in English and
Spanish, and well-formed links. A published project SHALL have at least one link (website, store or
public source code). A project whose source code is private SHALL have no source code link.

#### Scenario: Entry that breaks a rule

- **WHEN** a contributor adds an entry with a duplicate slug, a date such as `2026-1` or a published
  status and no link
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Private repository

- **WHEN** someone reads the Dianto entry and its pages
- **THEN** there is no link to its source code

## ADDED Requirements

### Requirement: Type label on every card

Every card in the Projects row SHALL show a label naming what it is, "Project" or "Article", in the
page's language, before its title. A project's card SHALL keep its status as well.

#### Scenario: Labels in Spanish

- **WHEN** a visitor reads the cards on `/es/`
- **THEN** the anvil, ci-web and Dianto cards are labelled "Proyecto" and the last card is labelled
  "Artículo"

#### Scenario: Screen reader

- **WHEN** a screen reader reads a card
- **THEN** the label is read with the card, before its title

### Requirement: Article card

An article's card SHALL show its cover, the label "Article", its date, its title as a level-three
heading, its summary in the page's language, its technologies and a link to its page, named "Read
article" with the title. Its cover SHALL also lead to the page when clicked or tapped, without a
second link for assistive technology or a second stop for the keyboard. It SHALL show no status, store
badge or external link.

#### Scenario: Keyboard and screen reader

- **WHEN** a keyboard user tabs through the article's card on `/en/`, or a screen reader lists its
  links
- **THEN** the article's page is reached through one link only, "Read article" followed by its title

#### Scenario: Click the cover

- **WHEN** a visitor on `/es/` clicks the article card's cover
- **THEN** the browser shows the article's page on `/es/`

### Requirement: Previous and next name the entry

The previous and next links at the end of a project's page or an article's page SHALL run over the
whole list, projects and articles, in its order. Each link SHALL say whether it leads to a project or
an article, and name it.

#### Scenario: From the last project to the article

- **WHEN** a visitor on the Dianto detail page in `/en/` reads the link to the next entry
- **THEN** it says "Next article:" followed by the article's title, and leads to the article's page

#### Scenario: From the article back

- **WHEN** a visitor on the article's page in `/es/` follows the link to the previous entry
- **THEN** the Dianto detail page is shown, and the link said "Proyecto anterior:" followed by
  "Dianto"
