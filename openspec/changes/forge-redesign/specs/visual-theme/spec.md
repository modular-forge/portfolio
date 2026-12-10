# Spec Delta

## MODIFIED Requirements

### Requirement: Palette

The site SHALL use only the colours of the forge palette for text, backgrounds, links, markers,
accents and illustrations: Soot `#17110d`, Hearth `#231913`, Ash `#f4ead8`, Pale Lemon `#ffefae`,
Peach Red `#f15a30`, Amber `#ffb454`, Green `#489b6e` and Nile Blue `#bce4e5`. Translucent mixes
of these colours are allowed for rules, soft text, markers and glows; other hues are not.

#### Scenario: A page uses the palette

- **WHEN** a visitor opens any page in either theme
- **THEN** the background, body text, links, bold markers, accents, sparks and the footer scene use
  the palette colours or translucent mixes of them, and no other hue appears in the site's own
  styles

### Requirement: Theme follows the system preference

The site SHALL show a dark theme (Soot background, Pale Lemon text) by default and a light theme
(Ash background, Soot text) when the visitor's system prefers a light colour scheme. Browser UI
such as scrollbars and the page canvas SHALL follow the active theme.

#### Scenario: System in light mode

- **WHEN** a visitor whose system prefers a light colour scheme opens a page
- **THEN** the page has an Ash background with Soot text

#### Scenario: System in dark mode

- **WHEN** a visitor whose system prefers a dark colour scheme opens a page
- **THEN** the page has a Soot background with Pale Lemon text, and the browser's scrollbars and
  canvas render in their dark variant

#### Scenario: No colour scheme preference

- **WHEN** a visitor whose browser reports no colour scheme preference opens a page
- **THEN** the page shows the dark theme

#### Scenario: The preference changes while the page is open

- **WHEN** the visitor switches the system colour scheme with the page open
- **THEN** the page switches theme without a reload

### Requirement: Text contrast

All text SHALL meet WCAG 2.2 AA contrast against its background in both themes: 4.5:1 for body
text and 3:1 for large text and for focus indicators. Peach Red, Amber and Green SHALL NOT be used
as the colour of text on the Ash background, and no spark or glow SHALL lower the contrast of the
text in front of it below those ratios.

#### Scenario: Body text and links in the light theme

- **WHEN** body text or a link is shown on the Ash background
- **THEN** its text colour is Soot (15.7:1), and Peach Red appears only as a decoration such as the
  link underline

#### Scenario: Links in the dark theme

- **WHEN** a link is shown on the Soot background or on a Hearth panel
- **THEN** its text colour is Peach Red (5.6:1 on Soot, 5.1:1 on Hearth) or another pair from the
  palette with at least 4.5:1

#### Scenario: Body text on a panel in the dark theme

- **WHEN** body text is shown on a Hearth panel
- **THEN** its text colour is Pale Lemon (14.9:1)

### Requirement: Self-hosted fonts

Display headings SHALL use Big Shoulders Display, body text Inter and labels, dates and technical
tags JetBrains Mono. The font files SHALL be served from the site's own origin together with their
licences. Text SHALL stay readable with system fallback fonts while the fonts load or if they fail.

#### Scenario: Fonts load from the site

- **WHEN** a visitor opens a page
- **THEN** every font file is requested from the site's own origin and no request goes to a
  third-party font service

#### Scenario: Fonts are slow or blocked

- **WHEN** the font files have not loaded
- **THEN** the text is shown immediately in a fallback font of similar size and replaced when the
  font arrives

#### Scenario: Licences are published

- **WHEN** someone browses the published site in either language
- **THEN** each font family's SIL Open Font License file is published under that language's
  `fonts/<family>/` folder, and the published fonts README names the served font file of each
  family and the licence that covers it

#### Scenario: Fraunces is no longer served

- **WHEN** a visitor opens any page
- **THEN** no Fraunces font file is requested, and the published site no longer contains Fraunces
  files or its licence

### Requirement: Link emphasis

Links in running text SHALL be recognisable without relying on colour alone: they carry a thick
underline in Peach Red that fills the link background on hover and keyboard focus, keeping the text
readable in both states.

#### Scenario: Hovering a link in the light theme

- **WHEN** the visitor hovers or focuses a link on the Ash background
- **THEN** the Peach Red underline grows to fill the link background and the text stays Soot
  (5.6:1 on Peach Red)

#### Scenario: Hovering a link in the dark theme

- **WHEN** the visitor hovers or focuses a link on the Soot background
- **THEN** the link background fills with Peach Red and the text turns Soot (5.6:1)

### Requirement: Bold text as a marker

Bold text SHALL be highlighted with a marker band behind its lower half: translucent Amber in the
light theme and translucent Green in the dark theme, keeping the text contrast of the surrounding
body.

#### Scenario: Bold text in each theme

- **WHEN** a paragraph contains bold text
- **THEN** the bold words show a marker band in the theme's marker colour and remain readable at 4.5:1
  or more

### Requirement: Motion respects the visitor's preference

Decorative motion (headline words rising into place, the bold marker drawing in, the link underline
growing, the ambient sparks and the glow and steam of the footer scene) SHALL run only when the
visitor has not asked for reduced motion. With reduced motion, every element SHALL appear directly
in its final state, no spark SHALL appear and the footer scene SHALL be still; colour changes MAY
remain.

#### Scenario: Reduced motion requested

- **WHEN** a visitor whose system requests reduced motion opens a page
- **THEN** headings and bold markers appear in their final state without movement, no spark appears,
  the footer scene is still, and nothing is left hidden

#### Scenario: No motion preference

- **WHEN** a visitor with no reduced-motion preference opens a page
- **THEN** animated headline words rise into place and bold markers draw in once, without flashing,
  and the ambient sparks start

## ADDED Requirements

### Requirement: Ambient sparks

Small sparks SHALL appear at scattered places in the side margins of the page and above the footer
scene, glow and fade out, in Amber, Pale Lemon or Peach Red, like sparks from a forge, with more of
them toward the end of the page. They SHALL be decorative: hidden from assistive technology and
never in the way of a click, a tap or text selection. No area of the screen SHALL flash more than
three times in any one second.

#### Scenario: Sparks come and go

- **WHEN** a visitor with no reduced-motion preference keeps a page open
- **THEN** sparks keep appearing and fading in the side margins and above the footer scene, more of
  them near the end of the page, and none behind text

#### Scenario: Sparks are not announced

- **WHEN** a screen-reader user reads a page
- **THEN** nothing about the sparks is announced

#### Scenario: Clicking through the sparks

- **WHEN** a visitor clicks a link or selects text where a spark is glowing
- **THEN** the link opens or the text is selected as if the spark were not there

#### Scenario: No flashing

- **WHEN** the sparks run for any period
- **THEN** no area of the screen changes brightness more than three times in any one second

### Requirement: Sparks rest when not seen

The sparks SHALL stop while the page is hidden, such as in a background tab or a minimised window,
and SHALL resume when the page is shown again, so the site spends no work on animation nobody sees.

#### Scenario: Switching tabs

- **WHEN** the visitor switches to another tab and comes back later
- **THEN** no spark is animated while the tab is hidden, and the sparks resume when it is shown
  again

### Requirement: Motion toggle

The header SHALL offer a button that stops and resumes the site's ongoing decorative animations
(the sparks and the footer scene's glow and steam). Its accessible name SHALL say what it will do,
in the page's language. It SHALL NOT be shown with reduced motion, when those animations never run.
Without scripts, no ongoing animation SHALL run.

#### Scenario: Stopping the animations

- **WHEN** a visitor activates the toggle while the sparks are running
- **THEN** the sparks fade out, the footer scene is still, and the toggle now offers to resume them

#### Scenario: Toggle announced

- **WHEN** a screen reader reaches the toggle on an English page while the animations run
- **THEN** it announces a button named "Pause animations"

#### Scenario: Toggle announced in Spanish

- **WHEN** a screen reader reaches the toggle on a Spanish page while the animations are stopped
- **THEN** it announces a button named "Reanudar animaciones"

#### Scenario: Keyboard

- **WHEN** a keyboard user focuses the toggle and presses Enter or Space
- **THEN** the animations stop or resume and the focus indicator stays visible on the toggle

#### Scenario: JavaScript disabled

- **WHEN** a visitor with JavaScript disabled opens a page
- **THEN** no spark appears, the footer scene is still, and no motion toggle is shown

### Requirement: Motion choice is remembered

Animations stopped with the motion toggle SHALL stay stopped on every later page load, in both
languages, until the visitor resumes them or clears the site data, and SHALL be stopped from the
first paint. The choice SHALL be stored only in the visitor's own browser and nothing about it
SHALL leave the browser.

#### Scenario: Choice survives a language switch

- **WHEN** a visitor stops the animations on `/en/` and then switches to Spanish
- **THEN** `/es/` opens with no sparks and the toggle offers to resume them

#### Scenario: Reload with animations stopped

- **WHEN** a visitor who stopped the animations reloads a page
- **THEN** no spark appears at any moment of the load

#### Scenario: Storage unavailable

- **WHEN** the browser blocks site storage and the visitor uses the toggle
- **THEN** the animations still stop or resume for the current page and no error is shown
