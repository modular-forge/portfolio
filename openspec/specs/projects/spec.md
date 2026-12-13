# projects Specification

## Purpose
Defines how the site presents the owner's projects: the projects section of the home page, the
detail page of each project, what a visitor sees for a project that does not exist, and the rules
every project entry follows so that adding one is a change to data only.

## Requirements

### Requirement: Projects section on the home page

The home page SHALL include a "Projects" section, reachable at the `#projects` fragment in both
languages, with a level-two heading, a short introduction and one card per listed entry, project or
article, in the order the list defines, laid out in a single horizontal row that scrolls sideways.
The row SHALL show anvil, ci-web, claude-harness, the article about the forge redesign and Dianto,
in that order: Dianto comes last while the app is not published.

#### Scenario: Spanish section

- **WHEN** a visitor scrolls past the hero on `/es/`
- **THEN** a section titled "Proyectos" shows five cards, first anvil, then ci-web, then
  claude-harness, then the article, then Dianto, with every visible text in Spanish

#### Scenario: Fragment link

- **WHEN** a visitor opens `/en/#projects`
- **THEN** the browser scrolls to the projects section

#### Scenario: More projects do not make the section taller

- **WHEN** the list has more projects than fit across the screen
- **THEN** the extra cards continue the same row to the right and the section keeps the height of
  one row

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

- **WHEN** the row holds no more cards than fit at once, three on a 1280 px wide screen
- **THEN** no previous or next button is shown

#### Scenario: Spanish names

- **WHEN** a screen reader reads the controls on `/es/`
- **THEN** they are announced as "Anterior" and "Siguiente" or longer Spanish names that say they
  move between projects

### Requirement: Slide positions for assistive technology

The row SHALL be announced as a carousel of projects, and each card as a slide with its position
in the list ("2 of 5" in English, "2 de 5" in Spanish). When the row comes to rest on a different
card after the visitor scrolls or uses the controls, the new position SHALL be announced politely,
naming whether that card is a project or an article, and nothing SHALL be announced when the page
loads.

#### Scenario: Slide label

- **WHEN** a screen reader reaches the ci-web card on `/en/`
- **THEN** it is announced as slide "2 of 5"

#### Scenario: Position after moving

- **WHEN** a screen reader user on `/es/` presses "Siguiente" with the first card in place on a
  phone
- **THEN** the new position, project 2 of 5, is announced in Spanish once the row stops

#### Scenario: Resting on the article

- **WHEN** the row comes to rest on the article's card on `/en/`
- **THEN** "Article 4 of 5" is announced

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

### Requirement: Project card

Each card SHALL show the project's cover, its eyebrow, its name as a level-three heading, its
summary in the page's language, its facts strip, its technologies, a link to its detail page and,
when the project has them, links to its website, its stores and its public source code. The cover
SHALL also lead to the detail page when clicked or tapped, without adding a second link for
assistive technology or a second stop for the keyboard. A link that leaves the site SHALL say where
it goes.

#### Scenario: Card of a project with public code

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** it shows the status "Published", the summary in English, a link to `/en/projects/anvil`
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

### Requirement: Project status

Each project SHALL have one status shown with its label in the page's language: published, in
development or archived.

#### Scenario: Labels in Spanish

- **WHEN** a visitor reads the cards on `/es/`
- **THEN** anvil, ci-web and claude-harness are labelled "Publicado" and Dianto is labelled
  "En desarrollo"

### Requirement: Technologies with logos

Each project SHALL list the technologies it uses, each shown with its name and, when the icon set
has one, a logo in a single colour that follows the current theme. A technology without a logo
SHALL be shown by its name in the same style. The logo SHALL be decorative: the name alone
identifies the technology for assistive technology.

#### Scenario: Logos follow the theme

- **WHEN** a visitor switches between the light and the dark theme
- **THEN** every technology logo takes the text colour of the theme and stays legible

#### Scenario: Screen reader

- **WHEN** a screen reader reads a project's technologies
- **THEN** it announces each technology's name once, with no description of the logo

#### Scenario: Technology without a logo

- **WHEN** a technology has no logo in the icon set, such as SQL Server
- **THEN** it is shown by its name, with the same border and spacing as the others

### Requirement: Cover without a screenshot

A project with no screenshot SHALL show a typographic cover with its name and a short detail of the
project, in the cover's aspect ratio, instead of an empty image area. A project with a screenshot
SHALL show the screenshot with a description in the page's language.

#### Scenario: Typographic cover

- **WHEN** a visitor sees the ci-web card
- **THEN** the cover shows the name "ci-web" and a short detail on the palette's colours, and no
  broken or empty image

### Requirement: Project detail page

Each project SHALL have a detail page at `/en/projects/<slug>` and `/es/projects/<slug>`,
prerendered in both languages. It SHALL show a link back to the projects section, the project's
eyebrow, the name as the only level-one heading, the summary, the facts strip, the cover (or the
media gallery in its place when the project has one), the technologies, the project's links, a
longer description and links to the previous and the next entry in the list, when they exist.

#### Scenario: Prerendered page

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the project's name, summary and description in Spanish

#### Scenario: Previous and next

- **WHEN** a visitor on the ci-web detail page follows the link to the next project
- **THEN** the claude-harness detail page is shown in the same language

#### Scenario: First project

- **WHEN** a visitor reads the anvil detail page
- **THEN** there is a link to the next project and no link to a previous one

#### Scenario: Back to the list

- **WHEN** a visitor on `/es/projects/dianto` follows the back link
- **THEN** the browser shows the projects section of `/es/`

#### Scenario: Date and kind

- **WHEN** a visitor reads `/en/projects/dianto`
- **THEN** the kind "Mobile app" is shown in the eyebrow and the date "2025-10" in the facts strip,
  each once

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
description, so that the gallery is visible and the video can be watched on YouTube before scripts
have run.

#### Scenario: Prerendered gallery

- **WHEN** a crawler requests `/es/projects/anvil` without running scripts
- **THEN** the response contains the video thumbnail, the "Ver en YouTube" link, ten thumbnails and
  their Spanish descriptions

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

### Requirement: anvil describes its Claude Code plugin

The anvil detail page SHALL describe its Claude Code plugin as part of the project, not as a
separate project.

#### Scenario: Plugin mentioned

- **WHEN** a visitor reads the anvil detail page
- **THEN** the description explains what the Claude Code plugin does, and the projects list has no
  separate plugin entry

### Requirement: Unknown project

A detail page address with a slug that matches no project SHALL show a "project not found" message
in the page's language with a link to the projects section, and SHALL NOT show another project.

#### Scenario: Mistyped slug

- **WHEN** a visitor opens `/en/projects/anvi`
- **THEN** the page says the project was not found and links to the projects section of `/en/`

### Requirement: Detail page metadata

Each detail page's title and meta description SHALL name the project or the article, by its name or
its title, and summarise it in the page's language.

#### Scenario: Spanish detail title

- **WHEN** a crawler reads `/es/projects/ci-web`
- **THEN** the title contains "ci-web" and the meta description is the project's Spanish summary

#### Scenario: Article title

- **WHEN** a crawler reads an article's page on `/es/`
- **THEN** the title contains the article's Spanish title and the meta description is its Spanish
  summary

### Requirement: Project entry rules

Every project entry SHALL have a unique lowercase slug among all entries, projects and articles,
made of letters, digits and hyphens, a date in `YYYY-MM` form, every visible text in English and
Spanish, and well-formed links. A published project SHALL have at least one link (website, store or
public source code). A project whose source code is private SHALL have no source code link.

#### Scenario: Entry that breaks a rule

- **WHEN** a contributor adds an entry with a duplicate slug, a date such as `2026-1` or a published
  status and no link
- **THEN** the project's automated checks fail before the change can be merged

#### Scenario: Private repository

- **WHEN** someone reads the Dianto entry and its pages
- **THEN** there is no link to its source code

### Requirement: Project platforms

Every project entry SHALL name at least one platform it runs on, each at most once, and SHALL name
Android when it has a Google Play link and iOS when it has an App Store link.

#### Scenario: Platforms that break a rule

- **WHEN** a contributor adds a project with no platform, a platform named twice, or a Google Play
  link without Android among its platforms
- **THEN** the project's automated checks fail before the change can be merged

### Requirement: Public facts only

Project texts SHALL describe only what is public: they SHALL NOT name the hosting, the home server,
its network or its addresses.

#### Scenario: ci-web description

- **WHEN** a visitor reads the ci-web detail page
- **THEN** it says the workflow deploys to the owner's own server, and names no server hardware,
  network service, host name or address

### Requirement: Store badges

A project with a Google Play or App Store link SHALL show the store's official badge, in the page's
language, as the link to that store on its card and its detail page. A project without store links
SHALL show no badge.

#### Scenario: Project published in both stores

- **WHEN** a project has Google Play and App Store links and a visitor reads its card on `/es/`
- **THEN** the card shows the Spanish Google Play and App Store badges, each linking to its store
  and announced with the store's name

#### Scenario: Project without store links

- **WHEN** a visitor reads the anvil, ci-web, claude-harness or Dianto card or detail page
- **THEN** no store badge is shown

### Requirement: Type label on every card

Every card in the Projects row SHALL show a label naming what it is, "Project" or "Article", in the
page's language, before its title. A project's card SHALL keep its status as well.

#### Scenario: Labels in Spanish

- **WHEN** a visitor reads the cards on `/es/`
- **THEN** the anvil, ci-web, claude-harness and Dianto cards are labelled "Proyecto" and the
  article's card is labelled "Artículo"

#### Scenario: Screen reader

- **WHEN** a screen reader reads a card
- **THEN** the label is read with the card, before its title

### Requirement: Article card

An article's card SHALL show its cover, the label "Article", its date, its title as a level-three
heading, its summary in the page's language, its technologies and a link to its page, named "Read
article" with the title. Its cover SHALL also lead to the page when clicked or tapped, without a
second link for assistive technology or a second stop for the keyboard. It SHALL show no status, store
badge or external link.

#### Scenario: Keyboard and screen reader

- **WHEN** a keyboard user tabs through the article's card on `/en/`, or a screen reader lists its
  links
- **THEN** the article's page is reached through one link only, "Read article" followed by its title

#### Scenario: Click the cover

- **WHEN** a visitor on `/es/` clicks the article card's cover
- **THEN** the browser shows the article's page on `/es/`

### Requirement: Previous and next name the entry

The previous and next links at the end of a project's page or an article's page SHALL run over the
whole list, projects and articles, in its order. Each link SHALL say whether it leads to a project or
an article, and name it.

#### Scenario: From a project to the article

- **WHEN** a visitor on the claude-harness detail page in `/en/` reads the link to the next entry
- **THEN** it says "Next article:" followed by the article's title, and leads to the article's page

#### Scenario: From the article back

- **WHEN** a visitor on the article's page in `/es/` follows the link to the previous entry
- **THEN** the claude-harness detail page is shown, and the link said "Proyecto anterior:" followed
  by "claude-harness"

### Requirement: Project eyebrow

Every project card and project detail page SHALL show an eyebrow, in the monospaced label style,
reading the project's kind, its status and each of its platforms, in that order and in the page's
language. Platform names SHALL be shown as they are named by their makers and are not translated.
On a card the eyebrow SHALL follow the "Project" type label.

#### Scenario: Card eyebrow in English

- **WHEN** a visitor reads the Dianto card on `/en/`
- **THEN** its eyebrow reads "Project", then "Mobile app", "In development", "Android" and "iOS"

#### Scenario: Detail eyebrow in Spanish

- **WHEN** a visitor reads `/es/projects/ci-web`
- **THEN** its eyebrow reads "Herramienta de desarrollo", "Publicado" and "GitHub Actions"

#### Scenario: Screen reader

- **WHEN** a screen reader reads a project's eyebrow
- **THEN** it reads the kind, the status and the platforms as words, without reading the visual
  separators between them

### Requirement: Project facts strip

Every project card and project detail page SHALL show, after the summary, a strip of two facts
from the project's data, labelled in the page's language: "Since" with its date (`YYYY-MM`), and
"Code": "Open source" for public code under an open source licence, "Source available" for public
code without one, and "Private" without public code. Assistive technology SHALL read the strip as
label and value pairs.

#### Scenario: Open source project

- **WHEN** a visitor reads the anvil card on `/en/`
- **THEN** its facts read "Since 2026-11" and "Code Open source"

#### Scenario: Source-available project

- **WHEN** a visitor reads the claude-harness card on `/en/`
- **THEN** its facts read "Since 2026-10" and "Code Source available"

#### Scenario: Source-available project in Spanish

- **WHEN** a visitor reads `/es/projects/ci-web`
- **THEN** its "Code" fact reads "Código disponible"

#### Scenario: Private project in Spanish

- **WHEN** a visitor reads `/es/projects/dianto`
- **THEN** its facts read "Desde 2025-10" and "Código Privado"

#### Scenario: Before scripts run

- **WHEN** a crawler requests `/en/projects/anvil` without running scripts
- **THEN** the response contains the eyebrow and the facts strip
