# articles Specification

## Purpose
Defines the owner's articles shown in the Projects section: an article's page, how its body of
sections, paragraphs, lists, figures and code is presented, the rules every article entry follows,
and what the first article tells.

## Requirements

### Requirement: Article page

Each article SHALL have a page at `/en/projects/<slug>` and `/es/projects/<slug>`, prerendered in
both languages. It SHALL show a link back to the projects section, the label "Article" and the
article's date, its title as the only level-one heading, its summary, its cover, its technologies,
its body, and the previous and next links of the list. It SHALL show no project status, store badge
or project links.

#### Scenario: Prerendered article

- **WHEN** a crawler requests `/es/projects/<slug>` of an article without running scripts
- **THEN** the response contains the article's title, summary and every section of its body in
  Spanish

#### Scenario: Article heading

- **WHEN** a screen-reader user lists the headings of an article's page
- **THEN** the title is the only level-one heading and each section's heading is a level-two heading
  under it, in the body's order

#### Scenario: Back to the list

- **WHEN** a visitor on an article's page in `/en/` follows the back link
- **THEN** the browser shows the projects section of `/en/`

### Requirement: Article body

An article's body SHALL be shown as its sections in order, each with its heading and its blocks:
paragraphs, bulleted lists, figures and code blocks. Every text SHALL be in the page's language,
except code, which is shown as written. The body SHALL stay readable from 320 px wide without the
page scrolling sideways.

#### Scenario: Spanish body

- **WHEN** a visitor reads an article on `/es/`
- **THEN** every heading, paragraph, list item, image description and caption is in Spanish

#### Scenario: Long code line on a phone

- **WHEN** a visitor reads a code block wider than a 320 px screen
- **THEN** the code block scrolls sideways on its own, keeps its line breaks, and the page does not
  scroll sideways

#### Scenario: Code block by keyboard

- **WHEN** a keyboard user reaches a code block that scrolls sideways
- **THEN** the code block can take the focus and be scrolled with the arrow keys, with a visible
  focus

### Requirement: Article figures

Each figure SHALL show a same-origin image with a description in the page's language, and a
caption under it. Figure images SHALL reserve their space before they load, load only as they come
near the screen, and offer a width that fits the screen.

#### Scenario: Screen reader

- **WHEN** a screen reader reaches a figure
- **THEN** it announces the image's description and the caption

#### Scenario: No layout shift

- **WHEN** a visitor scrolls an article while its figures load
- **THEN** the text around a figure does not move when its image arrives

#### Scenario: Phone

- **WHEN** a visitor reads an article on a 390 px wide screen
- **THEN** each figure loads an image no wider than needed for that screen, not the full-width file

### Requirement: Article entry rules

Every article entry SHALL have a unique slug among all entries, made of lowercase letters, digits and
hyphens, a date in `YYYY-MM` form, every visible text in English and Spanish, at least one section,
and at least one block in every section. Every figure image SHALL be a WebP file present in the
repository in the three gallery widths.

#### Scenario: Entry that breaks a rule

- **WHEN** a contributor adds an article with a slug already used by a project, a section with no
  block, or a figure whose smaller widths are missing
- **THEN** the automated checks fail before the change can be merged

#### Scenario: Missing translation

- **WHEN** a contributor adds a paragraph with only its English text
- **THEN** the build fails before the change can be merged

### Requirement: Article about the forge redesign

The site SHALL publish an article, in the Projects row, about the portfolio's forge redesign. It
SHALL tell why the site was redesigned as a forge, then the blacksmith intro, the rendered footer
scene and the final polish. For each it SHALL give the decisions taken and the problems met. It
SHALL include figures captured from the site.

#### Scenario: Reading the article

- **WHEN** a visitor reads the article on `/en/` or `/es/`
- **THEN** it explains the forge identity, the scroll-played intro rendered in Blender, the footer
  pieces rendered for each theme and the sticky header, the shorter run-up and the intro's sparks,
  with at least one figure of the intro and one of the footer scene

#### Scenario: In the row

- **WHEN** a visitor scrolls the Projects row
- **THEN** the fourth card is the article, labelled "Article", between claude-harness and Dianto

### Requirement: Honest about generative tools

The article SHALL say which parts of the scene came from generative tools: the blacksmith's
reference image and the blacksmith and anvil models. It SHALL also say which parts were built by
the owner's scripts: the other props, the rig, the poses, the lighting and the render. It SHALL NOT
present generated content as made by hand.

#### Scenario: Origin of the blacksmith

- **WHEN** a visitor reads how the blacksmith was made
- **THEN** the article says the model was generated from an image with an image-to-3D tool, then
  rigged, posed, lit and rendered by scripts in Blender

### Requirement: Article tells public facts only

Article texts and figures SHALL describe only what is public. They SHALL NOT name the hosting, the
home server, its network or its addresses. They SHALL show no personal data beyond what the site
already shows.

#### Scenario: Deployment mentioned

- **WHEN** the article mentions how the site is checked or deployed
- **THEN** it names only the public pieces, such as the static prerender, the Content-Security-Policy
  check and the continuous integration, and no server, host name or address
