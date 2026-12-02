## MODIFIED Requirements

### Requirement: Technologies with logos

Each project SHALL list the technologies it uses, each shown with its name and, when the icon set
has one, a logo in a single colour that follows the current theme. A technology without a logo
SHALL be shown by its name in the same style. The logo SHALL be decorative: the name alone
identifies the technology for assistive technology.

#### Scenario: Logos follow the theme

- **WHEN** a visitor switches between the light and the dark theme
- **THEN** every technology logo takes the text colour of the theme and stays legible

#### Scenario: Screen reader

- **WHEN** a screen reader reads a project's technologies
- **THEN** it announces each technology's name once, with no description of the logo

#### Scenario: Technology without a logo

- **WHEN** a technology has no logo in the icon set, such as SQL Server
- **THEN** it is shown by its name, with the same border and spacing as the others
