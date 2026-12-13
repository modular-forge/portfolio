# Spec Delta

## MODIFIED Requirements

### Requirement: Project facts strip

Every project card and project detail page SHALL show, after the summary, a strip of two facts
taken only from the project's data, each with its label in the page's language: "Since" with the
project's date in `YYYY-MM` form, and "Code" reading "Open source" when the project has a public
source code link under an open source licence, "Source available" when it has a public source code
link without an open source licence, or "Private" when it has none. The strip SHALL be readable as
label and value pairs by assistive technology.

#### Scenario: Open source project

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** its facts read "Since 2026-11" and "Code Open source"

#### Scenario: Source-available project

- **WHEN** a visitor reads the claude-harness card on `/en/`
- **THEN** its facts read "Since 2026-10" and "Code Source available"

#### Scenario: Source-available project in Spanish

- **WHEN** a visitor reads `/es/projects/ci-web`
- **THEN** its "Code" fact reads "Código disponible"

#### Scenario: Private project in Spanish

- **WHEN** a visitor reads `/es/projects/dianto`
- **THEN** its facts read "Desde 2025-10" and "Código Privado"

#### Scenario: Before scripts run

- **WHEN** a crawler requests `/en/projects/anvil` without running scripts
- **THEN** the response contains the eyebrow and the facts strip
