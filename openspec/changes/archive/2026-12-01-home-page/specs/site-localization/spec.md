# Spec Delta

## MODIFIED Requirements

### Requirement: Language switcher

Every page SHALL show a language switcher, available to keyboard and screen-reader users, as a
two-cell control with the language codes `ES` and `EN`: the current language is shown as the
selected cell and is not a link; the other cell links to the same page in the other language. The
link SHALL name the target language in that language and declare the target language. Switching
SHALL NOT store any preference on the visitor's device.

#### Scenario: Switching from English to Spanish

- **WHEN** a visitor on `/en/<path>` activates the switcher
- **THEN** the browser navigates to `/es/<path>`, the same page in Spanish

#### Scenario: Switcher is announced in the target language

- **WHEN** a screen reader reaches the switcher's link on an English page
- **THEN** the link's accessible name is "Español" and the link is marked as Spanish, so it is
  pronounced in Spanish, even though its visible text is `ES`

#### Scenario: Current language is shown, not linked

- **WHEN** a visitor looks at the switcher on a Spanish page
- **THEN** the `ES` cell is shown as selected, is identified to assistive technology as the current
  language, and is not a link

#### Scenario: Nothing is stored

- **WHEN** a visitor switches language
- **THEN** no cookie or browser storage entry is written
