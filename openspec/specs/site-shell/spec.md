# site-shell Specification

## Purpose
Defines the frame every page shares: the header with the brand and the site-wide controls, the
main region that holds the page, and the footer with the copyright and the contact address.

## Requirements

### Requirement: Shared header

Every page SHALL start with a header that shows the `modular·forge` brand as a link to the home page
in the current language, the section navigation, the language switcher, the theme toggle and the
motion toggle. The section navigation SHALL be a named navigation landmark that links to each
section of the home page that exists, in page order, and to no section that does not exist. Its
links SHALL work from any page: they open the home page of the current language at that section.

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

### Requirement: Page landmarks

Every page SHALL expose one banner (the header), one main region holding the page's own content and
one content-info region (the footer), so assistive technology can jump between them.

#### Scenario: Landmarks on the home page

- **WHEN** a screen-reader user lists the landmarks of the home page
- **THEN** exactly one banner, one main and one content-info landmark are announced

### Requirement: Shared footer

Every page SHALL end with a footer that shows `© <year> modular-forge`, where the year is the year
the site was built, the contact address `contacto@modular-forge.dev` as visible link text that
opens the visitor's mail client, and links to the owner's LinkedIn profile and to the GitHub
organisation `modular-forge`, each naming where it goes.

#### Scenario: Writing from the footer

- **WHEN** a visitor activates the address in the footer
- **THEN** the mail client opens a message to `contacto@modular-forge.dev`

#### Scenario: Copying the address

- **WHEN** a visitor selects the address in the footer
- **THEN** the selected text is the full address, ready to paste

#### Scenario: Profiles

- **WHEN** a visitor reads the footer on any page
- **THEN** it has a link named "LinkedIn" to the owner's profile and a link named "GitHub" to
  `https://github.com/modular-forge`

### Requirement: Shell adapts to the screen

From a 320 px wide viewport upwards, the header SHALL keep the brand and its controls on one row
and SHALL NOT cause horizontal scrolling; the footer MAY wrap its two parts onto separate rows.

#### Scenario: Small phone

- **WHEN** a visitor opens a page on a 320 px wide screen
- **THEN** the brand and the header controls fit on one row without horizontal scrolling

### Requirement: Section menu on narrow screens

When the section links and controls do not fit on one row, a menu button SHALL replace the section
links, the theme toggle and the motion toggle, and open them as a list; the button SHALL say whether
the menu is open, and the menu SHALL close when a link in it is followed or the Escape key is
pressed. Without scripts, the section links SHALL still be reachable.

#### Scenario: Opening the phone menu

- **WHEN** a visitor on a phone activates the menu button
- **THEN** the section links, the theme toggle and the motion toggle appear, and the button is
  announced as expanded

#### Scenario: Following a link from the menu

- **WHEN** a visitor activates "Projects" in the open phone menu
- **THEN** the page scrolls to the projects section and the menu closes

#### Scenario: Wide screen

- **WHEN** a visitor opens a page on a 1440 px wide screen
- **THEN** the section links, the theme toggle and the motion toggle are shown in the header row and
  there is no menu button

#### Scenario: Tablet

- **WHEN** a visitor opens a page on a 768 px wide screen, where the four section links, the theme
  toggle, the motion toggle and the language switcher do not fit on one row
- **THEN** the header shows the menu button instead of the section links, on one row

### Requirement: Header touch targets

Every interactive control in the header SHALL offer a target of at least 44 × 44 CSS pixels.

#### Scenario: Touch targets

- **WHEN** a visitor taps the language switcher, the theme toggle, the motion toggle, the menu
  button or a section link on a phone
- **THEN** each control's target measures at least 44 × 44 CSS pixels

### Requirement: Forge scene in the footer

Every page SHALL show a decorative forge scene at the top of its footer, as if the page ended at
the hearth: the forge with burning coal, a pile of coal, the anvil, a tool cabinet, a quench tub
and a workbench holding things being made (a chip, a video, a phone app, a web page, a design and a
3D print). The scene SHALL be hidden from assistive technology and hold no link or focusable
element.

#### Scenario: Reaching the end of a page

- **WHEN** a visitor scrolls to the end of any page on a wide screen
- **THEN** the forge, the coal, the anvil, the tool cabinet, the quench tub and the workbench with
  its objects are shown above the footer's links and copyright

#### Scenario: Scene not announced

- **WHEN** a screen-reader user reads or tabs through the footer
- **THEN** nothing in the scene is announced or focused, and the footer's address and profile links
  are reached as before

#### Scenario: Scene in each theme

- **WHEN** a visitor views the scene in the light and in the dark theme
- **THEN** it is drawn in each theme's palette colours, and the footer text next to it keeps its
  contrast

### Requirement: Forge scene fits the screen

From a 320 px wide viewport upwards, the forge scene SHALL NOT cause horizontal scrolling and SHALL
NOT cover the footer's text or links. On narrow screens it SHALL keep at least the forge and the
anvil, and add the other elements as the width allows.

#### Scenario: Small phone

- **WHEN** a visitor reaches the footer on a 320 px wide screen
- **THEN** the forge and the anvil are shown whole, the page does not scroll horizontally, and the
  footer's links remain readable and usable

#### Scenario: Wide screen

- **WHEN** a visitor reaches the footer on a 1440 px wide screen
- **THEN** every element of the scene is shown
