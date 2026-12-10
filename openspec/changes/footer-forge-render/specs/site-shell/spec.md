## MODIFIED Requirements

### Requirement: Forge scene in the footer

Every page SHALL show a decorative forge scene at the top of its footer, as if the page ended at
the hearth: the forge with burning coal, a pile of coal, the anvil, a tool cabinet, a quench tub
and a workbench holding things being made (a chip, a video, a phone app, a web page, a design and a
3D print). The pieces SHALL be rendered in the style of the home page's intro scene, with the same
low-poly models, materials and forge palette, and each theme SHALL show a version of the scene lit
for it. The scene SHALL be hidden from assistive technology and hold no link or focusable element.

#### Scenario: Reaching the end of a page

- **WHEN** a visitor scrolls to the end of any page on a wide screen
- **THEN** the forge, the coal, the anvil, the tool cabinet, the quench tub and the workbench with
  its objects are shown above the footer's links and copyright, in the same rendered style as the
  home page's intro

#### Scenario: Scene not announced

- **WHEN** a screen-reader user reads or tabs through the footer
- **THEN** nothing in the scene is announced or focused, and the footer's address and profile links
  are reached as before

#### Scenario: Scene in each theme

- **WHEN** a visitor views the scene in the light and in the dark theme
- **THEN** each theme shows the scene lit for it, and the footer text next to it keeps its contrast

#### Scenario: Switching the theme

- **WHEN** a visitor at the end of a page changes the theme with the theme toggle
- **THEN** the scene changes to the version for the new theme, with no piece missing or moved

## ADDED Requirements

### Requirement: Forge scene loads without delaying the page

The footer scene's images SHALL NOT delay the page. When scripts run, they SHALL load only when the
footer comes near the screen, and only those of the active theme. Their space SHALL be reserved, so
nothing in the footer moves when they arrive. Each image SHALL be offered at a size suited to the
screen's pixel density, and one theme's images SHALL stay within the design's weight budget.

#### Scenario: Opening a long page

- **WHEN** a visitor with JavaScript enabled opens the home page and has not scrolled near the
  footer
- **THEN** none of the scene's images has been requested

#### Scenario: Reaching the footer

- **WHEN** a visitor in the dark theme scrolls to the footer
- **THEN** only the dark theme's images are requested, and the footer's links and copyright keep
  their position while the images arrive

#### Scenario: No scripts

- **WHEN** a visitor with JavaScript disabled reaches the footer
- **THEN** the scene shows the images for the system's theme, whole and in place; the images of
  both themes may have loaded with the page, since browsers do not defer images without scripts

#### Scenario: Images not loaded

- **WHEN** a scene image fails to load
- **THEN** its space stays empty, the rest of the scene and the footer's text and links are shown
  as usual, and the page does not scroll horizontally

### Requirement: Pages keep their prerendered content while starting

Every prerendered page SHALL keep its content in place while its scripts start: the header, the
page's own content and the footer stay as the prerendered page painted them, nothing in them is
removed and drawn again, and nothing moves.

#### Scenario: Opening the home page

- **WHEN** a visitor opens the home page and its scripts start
- **THEN** the hero, the sections and the footer keep their place from the first paint, and the
  footer scene's images are not requested until the visitor scrolls near the footer

#### Scenario: Opening a project page

- **WHEN** a visitor opens a project's page in either language
- **THEN** the page's content stays in place while its scripts start, and the language link points
  to the same project in the other language
