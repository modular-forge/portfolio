# contact Specification

## Purpose
Defines the home page's contact section: how the site invites a visitor, especially a recruiter, to
write to the owner, and the ways to do it.

## Requirements

### Requirement: Contact section on the home page

The home page SHALL end with a "Contact" section, after the projects section, reachable at the
`#contact` fragment in both languages, with a level-two heading and a paragraph that invites the
visitor to write with a job offer or a question about a project, in the page's language.

#### Scenario: Spanish section

- **WHEN** a visitor reaches the end of `/es/`
- **THEN** the last section is titled "¿Hablamos?" and invites them to write with an "oferta de
  trabajo" or a question about a project

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#contact`
- **THEN** the browser scrolls to the contact section

### Requirement: Write by email

The section SHALL show the address `contacto@modular-forge.dev` as the visible text of a link that
opens the visitor's mail client with a subject already filled in, in the page's language. The
address SHALL be selectable as plain text.

#### Scenario: Writing from the section

- **WHEN** a visitor activates the address in the contact section on `/es/`
- **THEN** the mail client opens a message to `contacto@modular-forge.dev` with the subject
  "Contacto desde modular-forge.dev"

### Requirement: Profiles

The section SHALL link to the owner's LinkedIn profile and to the GitHub organisation
`modular-forge`, the same addresses as the footer, each link naming where it goes.

#### Scenario: Profile links

- **WHEN** a visitor reads the end of the contact section
- **THEN** it offers "LinkedIn" and "GitHub" links with the footer's addresses

### Requirement: No personal data beyond the public channels

The section SHALL NOT show a phone number, a postal address or a personal email address.

#### Scenario: Only public channels

- **WHEN** someone reads the contact section in either language
- **THEN** the only ways to reach the owner are the public address and the two profiles
