## MODIFIED Requirements

### Requirement: Hero introduction

The home page SHALL open with an eyebrow giving location and work mode, one page heading stating
what the owner builds, and a paragraph that introduces the owner by full name, states the
specialisation and the kind of job sought, in the page's language. The paragraph's mentions of the
projects, of the real cases and of how to reach the owner SHALL link to the projects, experience
and contact sections of the same language.

#### Scenario: English hero copy

- **WHEN** a visitor reads the top of `/en/`
- **THEN** the eyebrow reads "Orihuela, Spain · remote or hybrid", the only level-one heading reads
  "I build mobile and full-stack apps with Angular, from idea to store." and the paragraph starts
  with "I'm Jesús García Pérez"

#### Scenario: Spanish hero copy

- **WHEN** a visitor reads the top of `/es/`
- **THEN** the eyebrow reads "Orihuela, España · remoto o híbrido", the heading reads "Desarrollo
  apps móviles y fullstack con Angular, de la idea a la tienda." and the paragraph starts with "Soy
  Jesús García Pérez"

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
