## MODIFIED Requirements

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
