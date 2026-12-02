## MODIFIED Requirements

### Requirement: Shared header

Every page SHALL start with a header that shows the `modular·forge` brand as a link to the home page
in the current language, the section navigation, the language switcher and the theme toggle. The
section navigation SHALL be a named navigation landmark that links to each section of the home page
that exists, in page order, and to no section that does not exist. Its links SHALL work from any
page: they open the home page of the current language at that section.

#### Scenario: Brand returns home

- **WHEN** a visitor on any page of `/es/` activates the brand
- **THEN** the browser shows `/es/`, the home page in Spanish

#### Scenario: No links to missing sections

- **WHEN** a visitor reads the navigation now that the site has experience, education, projects
  and contact sections
- **THEN** it links to "Experience", "Education", "Projects" and "Contact", in that order, and to
  nothing else

#### Scenario: Section link from a project page

- **WHEN** a visitor on `/es/projects/anvil` activates "Experiencia" in the navigation
- **THEN** the browser shows the experience section of `/es/`

### Requirement: Shell adapts to the screen

From a 320 px wide viewport upwards, the header SHALL keep the brand and its controls on one row
and SHALL NOT cause horizontal scrolling; the footer MAY wrap its two parts onto separate rows.
When the section links and controls do not fit on one row, a menu button SHALL replace the section
links and the theme toggle, and open them as a list; the button SHALL say whether the menu is open,
and the menu SHALL close when a link in it is followed or the Escape key is pressed. Without
scripts, the section links SHALL still be reachable. Every interactive control in the header SHALL
offer a target of at least 44 × 44 CSS pixels.

#### Scenario: Small phone

- **WHEN** a visitor opens a page on a 320 px wide screen
- **THEN** the brand, the language switcher and the menu button fit on one row without horizontal
  scrolling

#### Scenario: Opening the phone menu

- **WHEN** a visitor on a phone activates the menu button
- **THEN** the section links and the theme toggle appear, and the button is announced as expanded

#### Scenario: Following a link from the menu

- **WHEN** a visitor activates "Projects" in the open phone menu
- **THEN** the page scrolls to the projects section and the menu closes

#### Scenario: Wide screen

- **WHEN** a visitor opens a page on a 1440 px wide screen
- **THEN** the section links and the theme toggle are shown in the header row and there is no menu
  button

#### Scenario: Touch targets

- **WHEN** a visitor taps the language switcher, the theme toggle, the menu button or a section link
  on a phone
- **THEN** each control's target measures at least 44 × 44 CSS pixels

#### Scenario: Tablet

- **WHEN** a visitor opens a page on a 768 px wide screen, where the four section links, the theme
  toggle and the language switcher do not fit on one row
- **THEN** the header shows the menu button instead of the section links, on one row
