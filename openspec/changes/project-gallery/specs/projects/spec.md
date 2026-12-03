# Spec Delta

## MODIFIED Requirements

### Requirement: Project detail page

Each project SHALL have a detail page at `/en/projects/<slug>` and `/es/projects/<slug>`,
prerendered in both languages. It SHALL show a link back to the projects section, the status, the
date and the kind of project, the name as the only level-one heading, the summary, the cover (or
the media gallery in its place when the project has one), the technologies, the project's links, a
longer description and links to the previous and the next project in the list, when they exist.

#### Scenario: Prerendered page

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the project's name, summary and description in Spanish

#### Scenario: Previous and next

- **WHEN** a visitor on the ci-web detail page follows the link to the next project
- **THEN** the Dianto detail page is shown in the same language

#### Scenario: First project

- **WHEN** a visitor reads the anvil detail page
- **THEN** there is a link to the next project and no link to a previous one

#### Scenario: Back to the list

- **WHEN** a visitor on `/es/projects/dianto` follows the back link
- **THEN** the browser shows the projects section of `/es/`

## ADDED Requirements

### Requirement: Media gallery on the detail page

The detail page of a project with a gallery SHALL show, in place of its cover, a main viewer and
below it a strip with one thumbnail per gallery item, in the order the data defines. The item shown
in the viewer SHALL be marked as current in the strip. A project without a gallery SHALL keep its
cover, and project cards on the home page SHALL keep their cover in every case.

#### Scenario: anvil detail page

- **WHEN** a visitor opens `/en/projects/anvil`
- **THEN** a viewer and a strip of ten thumbnails (the video and nine screenshots) are shown where
  the cover was, and no typographic cover is shown

#### Scenario: Project without a gallery

- **WHEN** a visitor opens `/en/projects/ci-web`
- **THEN** the typographic cover is shown and there is no viewer or thumbnail strip

#### Scenario: Home card keeps its cover

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** the card shows anvil's cover, not a screenshot or the gallery

### Requirement: Choosing a gallery item

Activating a thumbnail with a pointer, touch or the keyboard SHALL show that item in the viewer and
mark it as current, without leaving the page or moving focus away from the strip. Every thumbnail
SHALL be reachable with the keyboard and SHALL have a visible focus indicator.

#### Scenario: Click a thumbnail

- **WHEN** a visitor clicks the third screenshot's thumbnail on the anvil page
- **THEN** the viewer shows that screenshot and its thumbnail is marked as current

#### Scenario: Keyboard

- **WHEN** a keyboard user tabs to a thumbnail and presses Enter or Space
- **THEN** the viewer shows that item and focus stays on the thumbnail

#### Scenario: Screen reader

- **WHEN** a screen reader reaches the current thumbnail on `/es/projects/anvil`
- **THEN** it announces the item's Spanish description and that it is the current item

### Requirement: Video as the first gallery item

When a project has a video, it SHALL be the first item of the strip and the viewer's initial view.
In the viewer it SHALL be shown as a thumbnail with a play icon and SHALL be a link that opens the
video on YouTube in a new tab, announced with a description that names the video, its duration
and that it plays on YouTube. The video SHALL NOT be embedded in the page.

#### Scenario: Initial view

- **WHEN** a visitor opens `/en/projects/anvil`
- **THEN** the viewer shows the video thumbnail with a play icon, and the video's thumbnail is the
  first in the strip and marked as current

#### Scenario: Play the video

- **WHEN** a visitor activates the video in the viewer
- **THEN** the video opens on YouTube in a new tab and the portfolio stays open

#### Scenario: Spanish description

- **WHEN** a screen reader reaches the video link on `/es/projects/anvil`
- **THEN** it announces "Ver el vídeo de demostración de anvil en YouTube (1:17)" and that it opens
  in a new tab

#### Scenario: Content-Security-Policy unchanged

- **WHEN** the anvil detail page is loaded under the site's Content-Security-Policy
- **THEN** no request goes to YouTube until the visitor follows the link, and the policy has no new
  source

### Requirement: Screenshots in the dark theme

Gallery screenshots SHALL be the dark-theme captures of the product, shown the same whatever theme
the visitor has chosen for the site, each with its description in the page's language.

#### Scenario: Light theme

- **WHEN** a visitor using the light theme opens the anvil detail page and picks a screenshot
- **THEN** the viewer shows the dark-theme capture

#### Scenario: Description

- **WHEN** a screen reader reads a screenshot in the viewer on `/es/projects/anvil`
- **THEN** it announces the screenshot's Spanish description

### Requirement: Gallery images sized for the screen

Each gallery image SHALL be available in a thumbnail width for the strip, a medium width for
narrow screens and its full width. The strip SHALL load only thumbnails, the viewer SHALL load the
width that fits the screen, and every image SHALL reserve its space before it loads so that the
page does not shift.

#### Scenario: Phone

- **WHEN** a visitor opens the anvil detail page on a 390 px wide screen
- **THEN** the viewer loads the medium width, not the full-size image, and the strip loads only
  thumbnails

#### Scenario: No layout shift

- **WHEN** the gallery's images load
- **THEN** the content below the gallery does not move

### Requirement: Gallery before scripts run

The prerendered detail page SHALL contain the viewer's initial item and every thumbnail with its
description, so that the gallery is visible and the video link works before scripts have run.

#### Scenario: Prerendered gallery

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the video link, ten thumbnails and their Spanish descriptions

### Requirement: Gallery entry rules

A project's gallery SHALL have at most nine screenshots and at most one video. Every screenshot
and the video SHALL have a description in English and Spanish, the video SHALL link to YouTube,
and every image the gallery names SHALL exist in each of its widths.

#### Scenario: Too many screenshots

- **WHEN** a contributor adds a tenth screenshot to a project's gallery
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Missing image file

- **WHEN** a gallery entry names an image whose thumbnail or medium width is not in the repository
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Missing translation

- **WHEN** a screenshot's description has English text and an empty Spanish text
- **THEN** the project's automated checks fail before the change can be merged
