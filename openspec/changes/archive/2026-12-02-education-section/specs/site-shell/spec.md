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

- **WHEN** a visitor reads the navigation while the site has experience, education and projects
  sections but no contact section
- **THEN** it links to "Experience", "Education" and "Projects", in that order, and to nothing else

#### Scenario: Section link from a project page

- **WHEN** a visitor on `/es/projects/anvil` activates "Experiencia" in the navigation
- **THEN** the browser shows the experience section of `/es/`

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
