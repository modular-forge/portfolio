# Spec Delta

## MODIFIED Requirements

### Requirement: Theme can be forced from the root element

The site SHALL let the theme toggle force either theme, overriding the system preference, by setting
a single attribute on the root element, without changing any other style.

#### Scenario: Dark theme forced on a light system

- **WHEN** the root element is marked as dark while the system prefers light
- **THEN** the page renders the dark theme, including the browser's dark UI variant

#### Scenario: Forced theme ignores later system changes

- **WHEN** the visitor has forced the light theme and then switches the system to dark with the page
  open
- **THEN** the page stays in the light theme

## ADDED Requirements

### Requirement: Theme toggle

The header SHALL offer a button that switches between the light and the dark theme, starting from the
theme currently shown. Its accessible name SHALL say which theme it switches to, in the page's
language, and its icon SHALL show a moon in the light theme and a sun in the dark theme.

#### Scenario: Switching to dark

- **WHEN** a visitor on the light theme activates the toggle
- **THEN** the page switches to the dark theme without a reload and the toggle now offers the light
  theme

#### Scenario: Toggle announced

- **WHEN** a screen reader reaches the toggle on an English page shown in the light theme
- **THEN** it announces a button named "Switch to dark theme"

#### Scenario: Keyboard

- **WHEN** a keyboard user focuses the toggle and presses Enter or Space
- **THEN** the theme switches and the focus indicator stays visible on the toggle

### Requirement: Theme choice is remembered

A theme chosen with the toggle SHALL be stored only in the visitor's own browser and SHALL apply to
every later page load, in both languages, until the visitor chooses again or clears the site data.
Nothing about the choice SHALL leave the browser. Without a stored choice, the system preference
SHALL apply.

#### Scenario: Choice survives a language switch

- **WHEN** a visitor chooses the dark theme on `/en/` and then switches to Spanish
- **THEN** `/es/` opens in the dark theme

#### Scenario: Storage unavailable

- **WHEN** the browser blocks site storage and the visitor uses the toggle
- **THEN** the theme still switches for the current page and no error is shown

#### Scenario: No choice made

- **WHEN** a visitor who never used the toggle opens a page
- **THEN** the page follows the system colour scheme

### Requirement: Stored theme applies before the first paint

A remembered theme SHALL be in place before the page is first painted, so the page never shows the
other theme first, and it SHALL be applied without inline scripts so a policy that only allows
same-origin script files keeps working.

#### Scenario: Reload in dark on a light system

- **WHEN** a visitor who chose dark reloads a page while the system prefers light
- **THEN** the first frame painted is already dark

#### Scenario: JavaScript disabled

- **WHEN** a visitor with JavaScript disabled opens a page
- **THEN** the page follows the system colour scheme and shows no theme toggle that would do nothing
