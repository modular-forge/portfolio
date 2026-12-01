# experience Specification

## Purpose
Defines the home page's experience section: the real cases from the owner's work, presented as
context, problem, action and result, what the owner is responsible for day to day, and the career
timeline, so a recruiter sees how the owner works and not only where.

## Requirements

### Requirement: Experience section on the home page

The home page SHALL include an "Experience" section after the hero and before the projects
section, reachable at the `#experience` fragment in both languages, with a level-two heading and a
short introduction in the page's language.

#### Scenario: Spanish section

- **WHEN** a visitor scrolls past the hero on `/es/`
- **THEN** a section titled "Experiencia" comes first, then the projects section, with every
  visible text in Spanish

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#experience`
- **THEN** the browser scrolls to the experience section

### Requirement: Real cases

The section SHALL present two real cases, in this order: the end-to-end expense compensation and
the critical version upgrade. Each case SHALL show where it happened (employer and an unnamed
description of the client), a level-three heading, and four labelled parts: context, problem, what
the owner did and result.

#### Scenario: Case structure

- **WHEN** a visitor reads the first case on `/en/`
- **THEN** it shows "NTT DATA" with the client described as an occupational health organisation,
  the heading "End-to-end expense compensation" and the parts "Context", "Problem", "What I did"
  and "Result"

#### Scenario: Second case

- **WHEN** a visitor reads the second case
- **THEN** it explains that the project no longer built when the owner joined and that both apps
  were published in the stores again

### Requirement: Public facts only

The cases and the day-to-day text SHALL state only what the owner's CV states: the client SHALL NOT
be named, and no internal system, colleague or figure that is not in the CV SHALL appear.

#### Scenario: Client unnamed

- **WHEN** someone reads the experience section in either language
- **THEN** the client is described only as an organisation in the occupational health sector

### Requirement: Day to day

The section SHALL describe what the owner is responsible for in the current job, including that
the owner maintains the two mobile apps alone, works with the team on large features and helps
colleagues with mobile questions.

#### Scenario: Responsibilities listed

- **WHEN** a visitor reads "Day to day" on `/es/`
- **THEN** it says in Spanish that the owner maintains the two mobile apps alone, works with the
  team on large features and helps colleagues

### Requirement: Career timeline

The section SHALL list the owner's positions as an ordered list, most recent first, each with its
years, role and employer: full-stack developer at NTT DATA from 2023 to now, front-end developer at
NTT DATA in 2023, and full-stack developer at CETEM from 2021 to 2022.

#### Scenario: Timeline order

- **WHEN** a screen reader reaches the timeline
- **THEN** it announces a list of three items, starting with the current position at NTT DATA
