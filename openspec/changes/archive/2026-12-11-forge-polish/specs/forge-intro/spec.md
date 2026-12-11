## MODIFIED Requirements

### Requirement: Scroll plays the strike

While the visitor scrolls through the intro, the scene SHALL stay pinned to the viewport and advance
with the scroll position: the blacksmith raises the hammer and strikes the anvil three times, the
third blow the hardest, and rests the hammer on the anvil at the end. The hammer's first rise SHALL
take a short part of the scroll, so the first blow lands within half a screen of scrolling from the
top of the page. Scrolling back SHALL play the scene backwards. When the scene ends, the page SHALL
continue to the hero with no extra scroll left in between.

#### Scenario: Scrolling down

- **WHEN** a visitor scrolls down through the intro
- **THEN** the scene stays in place while the hammer rises and falls three times, and the hero then
  scrolls into view

#### Scenario: First blow comes soon

- **WHEN** a visitor on a 1440 × 900 screen scrolls down from the top of the home page
- **THEN** the first blow lands, and the first phrase appears, before the page has scrolled 450 px

#### Scenario: Scrolling back

- **WHEN** a visitor scrolls back up into the intro after the third blow
- **THEN** the scene plays backwards, matching the scroll position

#### Scenario: Jumping to a section

- **WHEN** a visitor activates "Projects" in the header from the top of the home page
- **THEN** the browser goes to the projects section without having to play the intro

## ADDED Requirements

### Requirement: Scene uses the screen on tablets and desktops

On screens from tablet size up, the intro SHALL show the scene larger than the whole frame would
fit, cropping only part of the frame's empty dark sky, so less empty stage is left above the scene.
The blacksmith, the anvil and the forge SHALL stay whole, and every phrase SHALL still sit beside
the scene. On phones the whole frame SHALL be shown, with the heading in its sky.

#### Scenario: Desktop

- **WHEN** a visitor opens `/en/` on a 1440 × 900 screen
- **THEN** the scene is shown larger than the whole frame would be, the forge's chimney is higher on
  the screen than with the whole frame, and the heading covers none of the blacksmith, the anvil or
  the forge

#### Scenario: Portrait tablet

- **WHEN** a visitor opens `/es/` on a 768 × 1024 screen
- **THEN** the scene fills more of the screen than the whole frame would, and the heading above it
  covers none of the blacksmith, the anvil or the forge

#### Scenario: Phone

- **WHEN** a visitor opens the home page on a 390 × 844 screen
- **THEN** the whole frame is shown, with the heading in its dark sky
