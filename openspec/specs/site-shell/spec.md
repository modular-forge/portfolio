# site-shell Specification

## Purpose
Defines the frame every page shares: the header with the brand and the site-wide controls, the
main region that holds the page, and the footer with the copyright and the contact address.

## Requirements

### Requirement: Shared header

Every page SHALL start with a header that shows the `modular·forge` brand as a link to the home page
in the current language, followed by the language switcher and the theme toggle. The header SHALL
link only to sections and pages that exist.

#### Scenario: Brand returns home

- **WHEN** a visitor on any page of `/es/` activates the brand
- **THEN** the browser shows `/es/`, the home page in Spanish

#### Scenario: No links to missing sections

- **WHEN** a visitor reads the header while the site has no experience, education, projects or
  contact section
- **THEN** the header contains no link to any of them

### Requirement: Page landmarks

Every page SHALL expose one banner (the header), one main region holding the page's own content and
one content-info region (the footer), so assistive technology can jump between them.

#### Scenario: Landmarks on the home page

- **WHEN** a screen-reader user lists the landmarks of the home page
- **THEN** exactly one banner, one main and one content-info landmark are announced

### Requirement: Shared footer

Every page SHALL end with a footer that shows `© <year> modular-forge`, where the year is the year
the site was built, and the contact address `contacto@modular-forge.dev` as visible link text that
opens the visitor's mail client.

#### Scenario: Writing from the footer

- **WHEN** a visitor activates the address in the footer
- **THEN** the mail client opens a message to `contacto@modular-forge.dev`

#### Scenario: Copying the address

- **WHEN** a visitor selects the address in the footer
- **THEN** the selected text is the full address, ready to paste

### Requirement: Shell adapts to the screen

From a 320 px wide viewport upwards, the header SHALL keep the brand and its controls on one row, the
footer MAY wrap its two parts onto separate rows, and neither SHALL cause horizontal scrolling. Every
interactive control in the header SHALL offer a target of at least 44 × 44 CSS pixels.

#### Scenario: Small phone

- **WHEN** a visitor opens a page on a 320 px wide screen
- **THEN** the brand, the language switcher and the theme toggle fit on one row without horizontal
  scrolling

#### Scenario: Touch targets

- **WHEN** a visitor taps the language switcher or the theme toggle on a phone
- **THEN** each control's target measures at least 44 × 44 CSS pixels
