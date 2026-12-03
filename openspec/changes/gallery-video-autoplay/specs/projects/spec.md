# Spec Delta

## MODIFIED Requirements

### Requirement: Project card

Each card SHALL show the project's cover, its status, its name as a level-three heading, its summary
in the page's language, its technologies, a link to its detail page and, when the project has
them, links to its website, its stores and its public source code. The cover SHALL also lead to the
detail page when clicked or tapped, without adding a second link for assistive technology or a
second stop for the keyboard. A link that leaves the site SHALL say where it goes.

#### Scenario: Card of a project with public code

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** it shows the status "In development", the summary in English, a link to `/en/projects/anvil`
  and a link to its source code on GitHub

#### Scenario: Card of a project without links

- **WHEN** a visitor reads the Dianto card
- **THEN** it shows a link to its detail page and no link to a store, a website or source code

#### Scenario: Click the cover

- **WHEN** a visitor on `/es/` clicks the anvil card's cover
- **THEN** the browser shows `/es/projects/anvil`

#### Scenario: Keyboard and screen reader

- **WHEN** a keyboard user tabs through the anvil card, or a screen reader lists its links
- **THEN** the detail page is reached through one link only, "View project anvil"

### Requirement: Media gallery on the detail page

The detail page of a project with a gallery SHALL show, in place of its cover, a main viewer and
below it a strip with one thumbnail per gallery item, in the order the data defines. The item shown
in the viewer SHALL be marked as current in the strip. A project without a gallery SHALL keep its
cover, and project cards on the home page SHALL show their cover, never the gallery.

#### Scenario: anvil detail page

- **WHEN** a visitor opens `/en/projects/anvil`
- **THEN** a viewer and a strip of ten thumbnails (the video and nine screenshots) are shown where
  the cover was, and no typographic cover is shown

#### Scenario: Project without a gallery

- **WHEN** a visitor opens `/en/projects/ci-web`
- **THEN** the typographic cover is shown and there is no viewer or thumbnail strip

#### Scenario: Home card keeps its cover

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** the card shows anvil's cover image and no viewer or thumbnail strip

### Requirement: Gallery before scripts run

The prerendered detail page SHALL contain the viewer's initial item and every thumbnail with its
description, so that the gallery is visible and the video can be watched on YouTube before scripts
have run.

#### Scenario: Prerendered gallery

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the video thumbnail, the "Ver en YouTube" link, ten thumbnails and
  their Spanish descriptions

## ADDED Requirements

### Requirement: Video played in the gallery

When a project has a video, it SHALL be the first item of the strip and the viewer's initial view.
In the viewer it SHALL be shown as a thumbnail with a play icon and a play control named with the
video and its duration. Activating the control SHALL replace the thumbnail with the YouTube player,
embedded from `youtube-nocookie.com`, which starts playing in the page. A link to watch the video on
YouTube in a new tab SHALL stay available while the video is the current item.

#### Scenario: Initial view

- **WHEN** a visitor opens `/en/projects/anvil`
- **THEN** the viewer shows the video thumbnail with a play icon, and the video's thumbnail is the
  first in the strip and marked as current

#### Scenario: Play the video in the page

- **WHEN** a visitor activates the play control in the viewer
- **THEN** the YouTube player replaces the thumbnail inside the viewer and starts the video, and the
  visitor stays on the portfolio

#### Scenario: Spanish name

- **WHEN** a screen reader reaches the play control on `/es/projects/anvil`
- **THEN** it announces "Reproducir el vídeo de demostración de anvil (1:17)" as a button

#### Scenario: Nothing from YouTube before playing

- **WHEN** a visitor opens the anvil detail page and does not play the video
- **THEN** the browser makes no request to YouTube or `youtube-nocookie.com`

#### Scenario: Watch on YouTube

- **WHEN** the video is the current item, whether playing or not
- **THEN** a "Watch on YouTube" link ("Ver en YouTube" on `/es/`) opens the video on YouTube in a
  new tab

#### Scenario: Leave the video

- **WHEN** the video is playing and the visitor picks a screenshot
- **THEN** the player is removed and the video stops

### Requirement: Previous and next arrows on the viewer

The viewer SHALL have a previous button on its left edge and a next button on its right edge,
named in the page's language, that show the previous or next item and mark it as current in the
strip. They SHALL loop from the last item to the first and from the first to the last. Each SHALL
be at least 24 by 24 CSS pixels with a visible focus indicator.

#### Scenario: Next

- **WHEN** a visitor on the anvil page presses the next button while the video is current
- **THEN** the viewer shows the first screenshot and its thumbnail is marked as current

#### Scenario: Loop

- **WHEN** a visitor presses the next button while the last screenshot is current
- **THEN** the viewer shows the video again

#### Scenario: Previous from the start

- **WHEN** a visitor presses the previous button while the video is current
- **THEN** the viewer shows the last screenshot

#### Scenario: Spanish names

- **WHEN** a screen reader reaches the arrows on `/es/projects/anvil`
- **THEN** they are announced as buttons with Spanish names, such as "Anterior" and "Siguiente"

### Requirement: Gallery changes item automatically

Once the page has started, the viewer SHALL show the next item every 4 seconds, looping, until the
visitor interacts with the gallery. It SHALL pause while the pointer is over the gallery or keyboard
focus is inside it, and resume when both leave. It SHALL stop for good once the visitor picks a
thumbnail, uses an arrow or plays the video; that is how a visitor stops it, and there is no
separate pause button. Automatic changes SHALL NOT be announced.

#### Scenario: Automatic change

- **WHEN** a visitor opens the anvil page and waits 4 seconds without touching the gallery
- **THEN** the viewer shows the first screenshot and its thumbnail is marked as current

#### Scenario: Pause on hover

- **WHEN** the pointer rests over the viewer for more than 4 seconds
- **THEN** the item does not change until the pointer leaves

#### Scenario: Stops after a choice

- **WHEN** a visitor picks the third thumbnail
- **THEN** the viewer stays on that item and no longer changes on its own

#### Scenario: Prerendered page

- **WHEN** a crawler requests `/en/projects/anvil` without running scripts
- **THEN** the viewer shows the video thumbnail and nothing changes

### Requirement: No automatic change with reduced motion

When the visitor's system asks for reduced motion, the gallery SHALL NOT change item on its own.

#### Scenario: Reduced motion

- **WHEN** a visitor whose system asks for reduced motion opens the anvil page and waits 10 seconds
- **THEN** the viewer still shows the video thumbnail

### Requirement: anvil cover on the home page

The anvil card on the home page SHALL show a screenshot of its board with a feature's detail panel
open as its cover, with a description in the page's language.

#### Scenario: Spanish cover

- **WHEN** a visitor reads the anvil card on `/es/`
- **THEN** the cover is the board screenshot and its description is in Spanish

## REMOVED Requirements

### Requirement: Video as the first gallery item

**Reason**: The video now plays in the page instead of only opening on YouTube, so the rule that it
is never embedded and the scenario that the policy has no new source no longer hold.

**Migration**: Replaced by "Video played in the gallery", which keeps the video as the first item
and initial view, embeds it from `youtube-nocookie.com` on demand and keeps a "Watch on YouTube"
link; the policy change is in `content-security`.
