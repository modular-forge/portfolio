# education Specification

## Purpose
Defines the home page's education section: the owner's studies, languages and technical background,
so a recruiter can check them at a glance in either language.

## Requirements

### Requirement: Education section on the home page

The home page SHALL include an "Education" section after the experience section and before the
projects section, reachable at the `#education` fragment in both languages, with a level-two
heading in the page's language.

#### Scenario: Section order

- **WHEN** a visitor scrolls through `/es/`
- **THEN** the sections appear as "Experiencia", "Formación" and "Proyectos"

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#education`
- **THEN** the browser scrolls to the education section

### Requirement: Studies

The section SHALL list the owner's studies, most recent first, each with its years, title and
school: the Bachelor's Degree in Computer Engineering at the Catholic University of Murcia (UCAM),
2017–2021, and the Higher Vocational Degree in Networked Computer Systems Administration at IES Las
Espeñetas, Orihuela, 2015–2017.

#### Scenario: Spanish studies

- **WHEN** a visitor reads the studies on `/es/`
- **THEN** the first item reads "2017 — 2021", "Grado en Ingeniería Informática" and "Universidad
  Católica de Murcia (UCAM)"

### Requirement: Languages

The section SHALL state the languages the owner speaks and their level: Spanish, native, and
English, B2.

#### Scenario: English languages

- **WHEN** a visitor reads the languages on `/en/`
- **THEN** they read "Spanish · native" and "English · B2"

### Requirement: Technical background

The section SHALL summarise the owner's main stack in one sentence and list the technologies from
the CV grouped by area, in this order: front end and mobile, back end, data and cloud, generative
AI, tools. Each group SHALL have a heading and each technology SHALL be shown as on the project
cards.

#### Scenario: Groups in order

- **WHEN** a visitor reads the technical background on `/en/`
- **THEN** it shows the groups "Front end and mobile", "Back end", "Data and cloud", "Generative
  AI" and "Tools", in that order, each with its technologies

#### Scenario: Only the CV

- **WHEN** someone compares the section with the owner's CV
- **THEN** every study, language and technology shown is in the CV
