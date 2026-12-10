## MODIFIED Requirements

### Requirement: Motion respects the visitor's preference

Decorative motion (the intro scene played by scroll, headline words rising into place, the bold
marker drawing in, the link underline growing, the ambient sparks and the glow and steam of the
footer scene) SHALL run only when the visitor has not asked for reduced motion. With reduced motion,
every element SHALL appear directly in its final state, the intro SHALL be a still frame with the
whole heading, no spark SHALL appear and the footer scene SHALL be still; colour changes MAY remain.

#### Scenario: Reduced motion requested

- **WHEN** a visitor whose system requests reduced motion opens a page
- **THEN** headings and bold markers appear in their final state without movement, the home page's
  intro is a still frame, no spark appears, the footer scene is still, and nothing is left hidden

#### Scenario: No motion preference

- **WHEN** a visitor with no reduced-motion preference opens a page
- **THEN** animated headline words rise into place and bold markers draw in once, without flashing,
  the ambient sparks start, and the home page's intro plays as the visitor scrolls

### Requirement: Motion toggle

The header SHALL offer a button that stops and resumes the site's decorative animations (the sparks,
the footer scene's glow and steam, and the home page's intro played by scroll). Its accessible name
SHALL say what it will do, in the page's language. It SHALL NOT be shown with reduced motion, when
those animations never run. Without scripts, no ongoing animation SHALL run.

#### Scenario: Stopping the animations

- **WHEN** a visitor activates the toggle while the sparks are running
- **THEN** the sparks fade out, the footer scene is still, the home page's intro becomes its still
  frame with the whole heading, and the toggle now offers to resume them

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
- **THEN** no spark appears, the footer scene is still, the home page's intro is a still frame, and no motion toggle is shown
