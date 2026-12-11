# forge-intro Specification

## Purpose
Defines the intro that opens the home page: a rendered forge scene where a blacksmith strikes the
anvil as the visitor scrolls and the page heading appears one phrase per blow, how it stays readable
and decorative, how it falls back to a still frame without motion, and how it loads without
delaying the page.

## Requirements

### Requirement: Intro scene opens the home page

The home page in each language SHALL open with a full-screen intro, before the hero: a blacksmith
at the anvil in the forge, lit by the fire, shown as a rendered scene in the site's forge palette.
The intro SHALL be the first thing below the header and SHALL appear only on the home page.

#### Scenario: Opening the home page

- **WHEN** a visitor opens `/en/` on a 1440 px wide screen
- **THEN** the first screen below the header shows the blacksmith at the anvil in the forge, with
  the heading in the space beside the scene, and the hero follows below it

#### Scenario: Other pages

- **WHEN** a visitor opens a project page such as `/es/projects/dianto`
- **THEN** no intro scene is shown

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

### Requirement: Heading forged on the blows

The page heading SHALL be shown over the intro in three phrases of the page's language, each
appearing on one hammer blow, the third carrying the heading's emphasis. Once a phrase has appeared
it SHALL stay visible while the visitor scrolls forward.

#### Scenario: Phrases on the blows in English

- **WHEN** a visitor scrolls `/en/` through the intro
- **THEN** "I build mobile and full-stack apps" appears on the first blow, "with Angular," on the
  second and "from idea to store." with emphasis on the third

#### Scenario: Phrases in Spanish

- **WHEN** a visitor scrolls `/es/` through the intro
- **THEN** "Desarrollo apps móviles y fullstack", "con Angular," and "de la idea a la tienda." appear
  on the first, second and third blows

### Requirement: Heading readable beside the scene

The intro's stage SHALL be dark in both themes. Every phrase of the heading SHALL sit beside the
scene, never over the blacksmith, the anvil or the forge, and SHALL keep at least 4.5:1 contrast
against the stage behind it at every point of the scroll and in both themes.

#### Scenario: Readable on the brightest frame

- **WHEN** the third blow lands, in either theme
- **THEN** each visible phrase keeps at least 4.5:1 contrast against the stage behind it and covers
  none of the blacksmith, the anvil or the forge

### Requirement: Still intro without motion

Without scripts, with reduced motion or with the animations paused, the intro SHALL show a single
still frame of the scene with the whole heading visible, and SHALL NOT pin the page or take more than
one screen of scrolling.

#### Scenario: Reduced motion

- **WHEN** a visitor whose system requests reduced motion opens the home page
- **THEN** the intro shows one still frame with the three phrases of the heading, and scrolling moves
  straight on to the hero

#### Scenario: No scripts

- **WHEN** a visitor opens the home page with JavaScript disabled
- **THEN** the intro shows one still frame with the whole heading, and nothing is pinned or hidden

#### Scenario: Paused animations

- **WHEN** a visitor pauses the animations with the motion toggle and reloads the home page
- **THEN** the intro is the still frame with the whole heading, as with reduced motion

### Requirement: Intro is decorative

The scene's frames SHALL be decorative: hidden from assistive technology, with no focusable element.
The heading SHALL remain the page's only level-one heading and be read as one sentence.

#### Scenario: Screen reader on the intro

- **WHEN** a screen reader reads the start of the home page
- **THEN** it announces the level-one heading once as one sentence and nothing of the scene's images

### Requirement: Intro loads without delaying the page

The intro's first frame SHALL be part of the prerendered page, with its space reserved, so the
heading and the scene's first frame paint without layout shift. The remaining frames SHALL load
after the first paint, in a size suited to the screen width, and SHALL stay within the weight budget
recorded in the design. Until a frame has loaded, the scene SHALL keep showing the nearest loaded
frame rather than an empty area.

#### Scenario: Slow connection

- **WHEN** a visitor on a slow connection opens the home page
- **THEN** the first frame and the heading appear without layout shift, and scrolling before the
  other frames arrive shows the nearest loaded frame

#### Scenario: Phone

- **WHEN** a visitor opens the home page on a 390 px wide screen
- **THEN** the frames loaded are the narrow set, and the page does not scroll horizontally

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
