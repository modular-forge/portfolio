# Spec Delta

## MODIFIED Requirements

### Requirement: Projects section on the home page

The home page SHALL include a "Projects" section, reachable at the `#projects` fragment in both
languages, with a level-two heading, a short introduction and one card per listed project, in the
order the list defines, laid out in a single horizontal row that scrolls sideways. The first
projects SHALL be anvil, ci-web and Dianto, in that order.

#### Scenario: Spanish section

- **WHEN** a visitor scrolls past the hero on `/es/`
- **THEN** a section titled "Proyectos" shows three cards, first anvil, then ci-web, then Dianto,
  with every visible text in Spanish

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#projects`
- **THEN** the browser scrolls to the projects section

#### Scenario: More projects do not make the section taller

- **WHEN** the list has more projects than fit across the screen
- **THEN** the extra cards continue the same row to the right and the section keeps the height of
  one row

## ADDED Requirements

### Requirement: Projects row scrolls and snaps to a card

The projects row SHALL scroll sideways with touch, trackpad, mouse and keyboard, and SHALL come to
rest with a card aligned, never between two cards. One swipe SHALL move at most one card. It SHALL
scroll and snap from the prerendered page, before any script runs. Reaching an end of the row SHALL
NOT stop the page from scrolling vertically.

#### Scenario: Swipe on a phone

- **WHEN** a visitor swipes the row to the left on a phone and lifts the finger halfway between two
  cards
- **THEN** the row settles with one whole card in place

#### Scenario: Fast swipe

- **WHEN** a visitor flicks the row quickly on a phone with the first card in place
- **THEN** the row stops at the second card, not further

#### Scenario: Keyboard

- **WHEN** a keyboard user moves focus into the row and presses the right arrow key
- **THEN** the row scrolls towards the next cards

#### Scenario: Before the app starts

- **WHEN** a visitor scrolls the row on the prerendered page before scripts have run
- **THEN** the row scrolls and snaps to a card

### Requirement: Card width by screen size

On a narrow screen the row SHALL show one card at a time, narrower than the row, so that the edge
of the next card is visible. On wider screens it SHALL show as many whole cards as fit at a
readable width.

#### Scenario: Phone

- **WHEN** a visitor reads the projects section on a 390 px wide screen
- **THEN** one card fills most of the row's width and the edge of the next card is visible

#### Scenario: Desktop

- **WHEN** a visitor reads the projects section on a 1280 px wide screen
- **THEN** several whole cards are visible side by side

### Requirement: Previous and next controls

The projects section SHALL offer "Previous" and "Next" buttons, named in the page's language, that
scroll the row by one card. A button SHALL be disabled while the row is at the end it points to;
when it becomes disabled while focused, focus SHALL move to the other button. Both buttons SHALL be
hidden while every card fits without scrolling. On wide screens they SHALL take no space of their
own between the heading and the cards.

#### Scenario: Same spacing as other sections on desktop

- **WHEN** a visitor reads the home page on a 1280 px wide screen
- **THEN** the space between the projects heading and the cards is the same as between the
  experience heading and its content

#### Scenario: Next

- **WHEN** a visitor on a phone presses "Next" with the first card in place
- **THEN** the row scrolls to the second card

#### Scenario: At the start

- **WHEN** the row shows its first card
- **THEN** "Previous" is disabled and "Next" is enabled

#### Scenario: Focus at the end

- **WHEN** a keyboard user presses "Next" until the last card is in place
- **THEN** "Next" becomes disabled and focus moves to "Previous"

#### Scenario: Everything fits

- **WHEN** a visitor reads the three current projects on a 1280 px wide screen
- **THEN** no previous or next button is shown

#### Scenario: Spanish names

- **WHEN** a screen reader reads the controls on `/es/`
- **THEN** they are announced as "Anterior" and "Siguiente" or longer Spanish names that say they
  move between projects

### Requirement: Slide positions for assistive technology

The row SHALL be announced as a carousel of projects, and each card as a slide with its position
in the list ("2 of 3" in English, "2 de 3" in Spanish). When the row comes to rest on a different
card after the visitor scrolls or uses the controls, the new position SHALL be announced politely,
and nothing SHALL be announced when the page loads.

#### Scenario: Slide label

- **WHEN** a screen reader reaches the ci-web card on `/en/`
- **THEN** it is announced as slide "2 of 3"

#### Scenario: Position after moving

- **WHEN** a screen reader user on `/es/` presses "Siguiente" with the first card in place on a
  phone
- **THEN** the new position, project 2 of 3, is announced in Spanish once the row stops

#### Scenario: Page load

- **WHEN** the home page loads
- **THEN** no position is announced

### Requirement: Reduced motion in the projects row

Scrolling started by the previous and next buttons SHALL be animated only when the visitor has not
asked for reduced motion; otherwise the row SHALL jump to the card.

#### Scenario: Reduced motion

- **WHEN** a visitor whose system asks for reduced motion presses "Next"
- **THEN** the row moves to the next card without an animated scroll

### Requirement: Cards animate as they enter and leave the row

While the row scrolls, by swipe or by the buttons, a card coming into view SHALL fade in and grow to
its full size, and a card leaving SHALL fade out and shrink, following the scroll. A card fully in
view SHALL be shown at full opacity and size. The effect SHALL be decorative: it SHALL NOT run when
the visitor asks for reduced motion, and a browser without support SHALL show the cards unanimated.

#### Scenario: Next card on a phone

- **WHEN** a visitor on a phone swipes from the first card to the second
- **THEN** the second card fades in and grows as it slides in, and the first fades out and shrinks
  as it leaves

#### Scenario: Card in place

- **WHEN** the row comes to rest
- **THEN** every card fully in view is at full opacity and size

#### Scenario: Reduced motion

- **WHEN** a visitor whose system asks for reduced motion scrolls the row
- **THEN** the cards move without fading or changing size
