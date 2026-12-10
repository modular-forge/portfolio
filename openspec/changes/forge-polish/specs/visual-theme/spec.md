## MODIFIED Requirements

### Requirement: Ambient sparks

Small sparks SHALL appear at scattered places in the side margins of the page, in the side margins
of the home page's intro while it plays, and above the footer scene. They SHALL glow and fade out, in
Amber, Pale Lemon or Peach Red, like sparks from a forge, with more of them toward the end of the
page. They SHALL be decorative: hidden from assistive technology and never in the way of a click, a
tap or text selection. No area of the screen SHALL flash more than three times in any one second.

#### Scenario: Sparks come and go

- **WHEN** a visitor with no reduced-motion preference keeps a page open
- **THEN** sparks keep appearing and fading in the side margins and above the footer scene, more of
  them near the end of the page, and none behind text

#### Scenario: Sparks during the intro

- **WHEN** a visitor with no reduced-motion preference scrolls through the home page's intro
- **THEN** sparks keep appearing and fading in the side margins of the pinned scene, none behind the
  heading, and they stop like the other sparks under reduced motion, paused animations or a hidden
  page

#### Scenario: Sparks are not announced

- **WHEN** a screen-reader user reads a page
- **THEN** nothing about the sparks is announced

#### Scenario: Clicking through the sparks

- **WHEN** a visitor clicks a link or selects text where a spark is glowing
- **THEN** the link opens or the text is selected as if the spark were not there

#### Scenario: No flashing

- **WHEN** the sparks run for any period
- **THEN** no area of the screen changes brightness more than three times in any one second
