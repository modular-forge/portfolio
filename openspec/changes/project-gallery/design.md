# Design

## Context

- A project's visual is `cover` (`project.ts`): a typographic cover or one screenshot. The detail
  page renders it with `ProjectCover` in a wide 21:9 frame, and the home cards use the same
  component.
- The site is prerendered and served under a strict Content-Security-Policy (`scripts/csp.mjs`):
  only same-origin images and scripts, no inline scripts. Hydration runs without event replay
  (`app.config.ts`), so a click before the app hydrates does nothing.
- Specs can read files from the repository with `node:fs` (as `theme-init.spec.ts` does), so the
  data spec can check that image files exist.
- anvil's material is 9 screenshots of 1920×1200 (16:10) in dark and light, and a 1280×720 (16:9)
  video thumbnail, with descriptions in English and Spanish.

## Goals / Non-Goals

**Goals:**

- A gallery is data only: adding one to another project changes `projects.data.ts` and adds images.
- The viewer keeps the same size whatever item it shows, so switching items never moves the page.
- Nothing new on the network beyond same-origin WebP files.

**Non-Goals:**

- A live-region announcement when the viewer changes. The activated thumbnail already names the
  item and is marked as current; the viewer is next to it in reading order.
- Swipe gestures on the viewer, or previous and next buttons on it. The strip is the only control.

## Decisions

### Data model: an optional `gallery` beside `cover`

```ts
interface GalleryImage {
  /** Full-width file; the smaller widths follow the naming convention below. */
  readonly image: `projects/${string}.webp`;
  readonly alt: Localized;
  readonly width: number;
  readonly height: number;
}
interface ProjectVideo {
  readonly url: `https://youtu.be/${string}`;
  readonly thumbnail: GalleryImage; // alt is the link's description
}
interface ProjectMedia {
  readonly video?: ProjectVideo;
  readonly screenshots: readonly GalleryImage[];
}
// Project: readonly gallery?: ProjectMedia;
```

`cover` stays required: the home card always uses it, and the detail page uses it only when there
is no gallery. Alternative considered: putting the gallery inside `ProjectCover` as a third variant.
That would force the home card to choose a gallery item and would mix two different jobs in one
type.

The YouTube link is a template literal type, like the other links, so a malformed URL fails to
compile.

### Image widths by naming convention

For `projects/anvil/01-home.webp` (full width), the repository also holds `01-home-960.webp`
(viewer on narrow screens) and `01-home-320.webp` (strip). The data names only the full-width file.
The component derives the other two names, and `projects.data.spec.ts` checks with `node:fs` that
all three exist under `public/`.

Alternative considered: listing every width in the data. That repeats the same information for
each image and invites mismatches. The convention keeps the data short and the spec enforces it.

The smaller files are produced once with `ffmpeg` (scale to width, WebP encoder) and committed. No
build step and no package are added, as the proposal states. File names drop the `dark-` prefix
(`01-home.webp` … `09-palette.webp`, `video.webp`) because only the dark set is used.

### Component: `ProjectGallery`, a viewer plus a strip of buttons

- A `selected` signal holds the index of the current item. Item 0 is the video when there is one,
  then the screenshots in order.
- The strip is a list of `<button type="button">`. Each one holds the 320 px thumbnail, whose `alt`
  gives the button its name. The current button has `aria-current="true"` and a visible selected
  style. The strip is wrapped in an element named by an i18n text ("Screenshots and video").
  - `aria-current` was chosen over `aria-pressed` because the buttons do not toggle independently:
    one of them is the current item of a set.
  - A tab or listbox pattern was not chosen: it needs roving focus and arrow keys. Plain buttons in
    the tab order meet the spec with less code and fewer ways to fail.
- The video's strip button gets its own i18n name ("Video: {name}" / "Vídeo: {name}") because the
  button selects the video and does not play it. The video's `alt` ("Play … on YouTube (1:17)") is
  used only on the viewer's link.
- Viewer:
  - For a screenshot, one `<img>` with `srcset` (960w and full width), `sizes` matching the
    article's content width, and `width`/`height`.
  - For the video, an `<a appExternalLink [href]="url">` that wraps the thumbnail (its `alt` is the
    link's name) and a decorative inline SVG play icon (`aria-hidden="true"`). `appExternalLink`
    already adds the new-tab behaviour and the localized "opens in a new tab" note.
- Only the current item's image is in the DOM, so the other full-size images are never downloaded
  until they are chosen. The initial viewer image loads eagerly (it replaces the detail page's eager
  cover). Strip thumbnails load lazily.

### Fixed 16:10 viewer frame

The viewer has a fixed `aspect-ratio: 16 / 10` (the screenshots' ratio) with `object-fit: contain`
on a dark background. The 16:9 video thumbnail is letterboxed and the page never changes height
when the visitor switches items. The background is a fixed dark colour, not a theme token, because
the screenshots are always dark.

Alternative considered: each item at its own ratio. Rejected, because the content below would jump
on every switch.

### Strip layout

The strip is a single row that scrolls sideways when the thumbnails do not fit (always on phones,
where the ten thumbnails exceed the width), with `scroll-snap-type: x proximity`. On wide screens,
ten thumbnails at about 1/6 of the content width fit in two lines or scroll a little. The exact
thumbnail size is tuned in the browser check. Keyboard focus scrolls a thumbnail into view natively.
Before writing the SCSS, the patterns (`aspect-ratio`, `object-fit`, scroll-snap, `srcset`/`sizes`)
are looked up with the `modern-web-guidance` skill against the Baseline Widely available target.

### Where it goes in `ProjectDetail`

`@if (project.gallery)` renders `<app-project-gallery>` where `<app-project-cover>` is today. The
gallery uses the content width instead of the 21:9 full-bleed cover frame.

### Texts

- Descriptions are `Localized` data read with `injectLocalized()`, as with other project texts.
  They are copied verbatim from the handoff manifest.
- The fixed labels (the strip's name and the video button's name) are i18n texts translated in
  `messages.es.xlf` through `npm run extract-i18n`.

## Risks / Trade-offs

- [Thumbnails do nothing until the app hydrates (no event replay)] → Hydration starts at load on a
  small page. The prerendered viewer already shows the first item and its working video link, which
  is what the spec requires before scripts run.
- [The 1920 px image is large on desktop: about 40–65 KB per screenshot] → Only the current item is
  loaded, and phones get the 960 px file through `srcset`.
- [A contributor adds an image without its smaller widths] → `projects.data.spec.ts` fails, as the
  gallery entry rules require.
- [The handoff descriptions include the duration "1:17"; if the video is replaced, the text goes
  stale] → The duration lives in the same data entry as the URL, so both are changed together.

## Migration Plan

Additive: projects without `gallery` render exactly as before. Rollback is reverting the PR; no
other part of the site depends on the new field.
