# home-page Specification

## Purpose
Defines what the home page tells a visitor who arrives at the site: who the owner is, what they
build, what kind of job they are looking for, and how the introduction is laid out on desktop and
phone screens.

## Requirements

### Requirement: Home page at the site root

Each language's root (`/en/` and `/es/`) SHALL show the home page, and it SHALL be the page the brand
link returns to.

#### Scenario: Opening the Spanish root

- **WHEN** a visitor opens `/es/`
- **THEN** the home page is shown in Spanish, with no framework placeholder content

### Requirement: Hero introduction

The home page SHALL open with one page heading stating what the owner builds, shown over the intro
scene, followed by the hero: an eyebrow giving location and work mode and a paragraph that
introduces the owner by full name, states the specialisation and the kind of job sought, in the
page's language. The paragraph's mentions of the projects, of the real cases and of how to reach the
owner SHALL link to the projects, experience and contact sections of the same language.

#### Scenario: English hero copy

- **WHEN** a visitor reads the top of `/en/`
- **THEN** the only level-one heading reads "I build mobile and full-stack apps with Angular, from
  idea to store.", and the hero below the intro shows the eyebrow "Orihuela, Spain · remote or
  hybrid" and a paragraph that starts with "I'm Jesús García Pérez"

#### Scenario: Spanish hero copy

- **WHEN** a visitor reads the top of `/es/`
- **THEN** the heading reads "Desarrollo apps móviles y fullstack con Angular, de la idea a la
  tienda.", the eyebrow reads "Orihuela, España · remoto o híbrido" and the paragraph starts with
  "Soy Jesús García Pérez"

#### Scenario: Job sought is stated

- **WHEN** a visitor reads the introduction paragraph in either language
- **THEN** it says the owner is looking for a team to join, remotely or hybrid near Orihuela

#### Scenario: Projects linked from the introduction

- **WHEN** a visitor on `/es/` activates "proyectos que he creado" in the introduction
- **THEN** the browser scrolls to the projects section of `/es/`

#### Scenario: Real cases linked from the introduction

- **WHEN** a visitor on `/en/` activates "how I've worked on real cases" in the introduction
- **THEN** the browser scrolls to the experience section of `/en/`

#### Scenario: Contact linked from the introduction

- **WHEN** a visitor on `/es/` activates "la forma de escribirme" in the introduction
- **THEN** the browser scrolls to the contact section of `/es/`

### Requirement: Heading reads as one sentence

The page heading SHALL be announced by assistive technology and read by search engines as one
continuous sentence, even when its words are styled or animated separately.

#### Scenario: Screen reader on the heading

- **WHEN** a screen reader reads the level-one heading
- **THEN** it announces the sentence once, with its words in order and no word repeated or split

### Requirement: Owner's photo

The hero SHALL show a photo of the owner, cropped to a 4:5 portrait inside a frame offset by a Peach
Red outline, with alternative text that names the owner in the page's language. The published image
SHALL carry no camera or location metadata.

#### Scenario: Photo described

- **WHEN** a screen reader reaches the photo on `/es/`
- **THEN** it announces a description that includes "Jesús García Pérez" in Spanish

#### Scenario: No metadata

- **WHEN** someone downloads the published photo and inspects it
- **THEN** it contains no EXIF, GPS or camera data

### Requirement: Hero layout per screen size

On wide screens the hero SHALL place the text (eyebrow and paragraph) and the photo side by side,
text first; on narrow screens it SHALL stack eyebrow, paragraph and photo in one column. The page
SHALL not scroll horizontally from 320 px wide upwards.

#### Scenario: Desktop

- **WHEN** a visitor reaches the hero on a 1440 px wide screen
- **THEN** the photo sits to the right of the eyebrow and paragraph

#### Scenario: Phone

- **WHEN** a visitor reaches the hero on a 390 px wide screen
- **THEN** the photo appears below the paragraph and nothing overflows horizontally

### Requirement: Hero loads without layout shift

The intro and the hero SHALL reserve the space of the scene's first frame and of the photo before
the images load, so the heading and the text do not move when they arrive.

#### Scenario: Slow image

- **WHEN** the scene's first frame or the photo arrives after the text has been painted
- **THEN** the heading and paragraph keep their position

### Requirement: Home page metadata

The home page's title and meta description SHALL name the owner and the role in the page's
language.

#### Scenario: Title of the Spanish home page

- **WHEN** a crawler reads `/es/`
- **THEN** the title contains "Jesús García Pérez" and the meta description describes the role in
  Spanish
