## MODIFIED Requirements

### Requirement: Forge scene in the footer

Every page SHALL show a decorative forge scene at the top of its footer: a workbench holding
things being made, the forge with burning coal, the anvil, a pile of coal, a quench tub and a tool
cabinet. The pieces SHALL be rendered in the style of the home page's intro scene, with the same
low-poly models, materials and forge palette, and each theme SHALL show a version of the scene lit
for it. The scene SHALL be hidden from assistive technology and hold no link or focusable element.

#### Scenario: Reaching the end of a page

- **WHEN** a visitor scrolls to the end of any page on a wide screen
- **THEN** the workbench with its objects (a chip, a video, a phone app, a web page, a design and a
  3D print), the forge, the anvil, the coal, the quench tub and the tool cabinet are shown in that
  order above the footer's links and copyright, in the same rendered style as the home page's intro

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

### Requirement: Forge scene fits the screen

From a 320 px wide viewport upwards, the forge scene SHALL NOT cause horizontal scrolling and SHALL
NOT cover the footer's text or links. Its pieces SHALL go in this order: the workbench, the forge,
the anvil, the coal, the quench tub and the tool cabinet. On narrow screens it SHALL keep at least
the workbench, the forge and the anvil, scaled down together if needed, and add the coal, then the
tub, then the cabinet as the width allows.

#### Scenario: Small phone

- **WHEN** a visitor reaches the footer on a 320 px wide screen
- **THEN** the workbench, the forge and the anvil are shown whole, in that order, the page does not
  scroll horizontally, and the footer's links remain readable and usable

#### Scenario: Tablet

- **WHEN** a visitor reaches the footer on a 768 px wide screen
- **THEN** the workbench, the forge and the anvil are shown, and the cabinet is not

#### Scenario: Wide screen

- **WHEN** a visitor reaches the footer on a 1440 px wide screen
- **THEN** every element of the scene is shown, in the order above

## ADDED Requirements

### Requirement: Header stays in reach

With scripts, the header SHALL stay at the top of the screen. Once the page has scrolled it SHALL
turn into a rounded bar with a subtle gradient, dark in both themes over the home page's dark intro,
and back at the top it SHALL look as it does in the page. Its text and controls SHALL keep their
contrast, and nothing reached from a section link or by keyboard SHALL be hidden under it. Without
scripts it SHALL scroll with the page.

#### Scenario: Scrolling down a page

- **WHEN** a visitor scrolls down any page with JavaScript enabled
- **THEN** the header stays at the top of the screen as a rounded bar with a subtle gradient, and its
  links and controls keep working

#### Scenario: Back at the top

- **WHEN** the visitor scrolls back to the top of the page
- **THEN** the header looks as it did when the page opened

#### Scenario: Over the intro in the light theme

- **WHEN** a visitor in the light theme scrolls into the home page's dark intro
- **THEN** the bar turns dark, as in the dark theme, and the header's text and controls keep at
  least 4.5:1 contrast against it
- **AND** once the intro has scrolled past the bar, the bar is light again

#### Scenario: Section link

- **WHEN** a visitor activates "Projects" in the header
- **THEN** the projects section's heading is shown below the header, not under it

#### Scenario: Keyboard focus

- **WHEN** a keyboard user tabs to a link near the top of the screen
- **THEN** the focused link is not hidden under the header

#### Scenario: Reduced motion

- **WHEN** a visitor whose system requests reduced motion scrolls down
- **THEN** the header changes to the bar at once, without a transition

#### Scenario: No scripts

- **WHEN** a visitor with JavaScript disabled scrolls down a page
- **THEN** the header scrolls away with the page, as before
