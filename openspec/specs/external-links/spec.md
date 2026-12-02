# external-links Specification

## Purpose
Defines how links to other sites behave everywhere on the portfolio: they open in a new tab so the
portfolio stays open, they are isolated from it, and assistive technology announces the new tab.

## Requirements

### Requirement: External links open in a new tab

Every link whose destination is another site SHALL open in a new browser tab. Links to pages and
sections of the portfolio, the language switcher and the email link SHALL open where they are.

#### Scenario: LinkedIn from the footer

- **WHEN** a visitor on `/es/` activates "LinkedIn" in the footer
- **THEN** the profile opens in a new tab and the portfolio stays open in the original tab

#### Scenario: Internal link

- **WHEN** a visitor activates "Ver proyecto" on a project card
- **THEN** the detail page opens in the same tab

#### Scenario: Email link

- **WHEN** a visitor activates the address in the contact section
- **THEN** the mail client opens and no new browser tab is created

### Requirement: External links are isolated

A link that opens another site SHALL NOT give that site access to the portfolio's tab and SHALL NOT
send the portfolio's address as referrer.

#### Scenario: Opened page cannot control the portfolio

- **WHEN** a visitor opens a project's GitHub repository from its detail page
- **THEN** the opened page has no reference to the portfolio's window

### Requirement: New tab is announced

Every link that opens a new tab SHALL tell assistive technology so, in the page's language, without
changing its visible text.

#### Scenario: Screen reader on a Spanish page

- **WHEN** a screen reader reaches the "GitHub" link in the contact section of `/es/`
- **THEN** it announces the link name and that it opens in a new tab, in Spanish

### Requirement: Every external link follows the rules

No page SHALL have a link to another site that opens in the same tab, lacks the isolation or lacks
the announcement.

#### Scenario: Pages checked

- **WHEN** the home page and a project detail page are rendered in the tests
- **THEN** every link whose destination starts with `http` opens in a new tab, is isolated and is
  announced
