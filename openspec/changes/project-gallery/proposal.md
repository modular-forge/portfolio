# Proposal

## Why

A project detail page only shows a typographic cover and text, so a visitor cannot see what the
product looks like. anvil now has screenshots of its board and a short demo video on the
modular-forge YouTube channel, and showing them is the clearest way to explain the product.

## What Changes

- A project can have a **media gallery**: an optional video and up to nine screenshots, declared in
  `projects.data.ts` like the rest of its content.
- The detail page of a project with a gallery shows, in place of its typographic cover, a **main
  viewer** with a **strip of thumbnails** below it. Activating a thumbnail shows that item in the
  viewer. Mouse, touch and keyboard all work.
- When the project has a video, it is the first item of the strip and the viewer's initial view: a
  self-hosted thumbnail with a play icon that links to the video on YouTube and opens it in a new
  tab. The video is not embedded, so the Content-Security-Policy does not change.
- Screenshots are always the dark-theme captures, whatever theme the visitor uses.
- Each image is served in three widths (strip thumbnail, mobile and full size) so that the strip
  and phones download little. The smaller versions are generated once and committed as files.
- Every screenshot and the video link have a description in English and Spanish.
- anvil gets the first gallery: its video and nine dark screenshots under `public/projects/anvil/`.
- Project cards on the home page do not change: they keep their cover.

## Out of scope

- A lightbox or full-screen view of a screenshot. It can be added on top of the viewer later.
- Embedding the YouTube player, or any change to the Content-Security-Policy.
- Light-theme screenshots, or switching screenshots with the visitor's theme.
- Galleries for ci-web and Dianto (they have no material yet).
- Automatic slideshow or autoplay.
- An image-processing step in the build: the resized files are produced once, outside the build.

## Dependencies

None. Angular templates, signals and native HTML cover the viewer and the strip. The resized images
are produced once with a tool already on the developer's machine, and nothing new goes into
`package.json`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `projects`: the detail page shows a media gallery (viewer, thumbnail strip, video link) for a
  project that has one, in place of the cover; new entry rules for gallery data (at most nine
  screenshots, descriptions in both languages, a YouTube video link, image files present in every
  width).

## Impact

- `src/app/projects/project.ts`: new optional `gallery` field with typed screenshots and video.
- `src/app/projects/projects.data.ts`: anvil's gallery with its descriptions.
- New `ProjectGallery` component under `src/app/projects/`, used by `ProjectDetail`.
- `projects.data.spec.ts`: gallery rules and a check that every referenced file exists.
- `public/projects/anvil/`: 10 images × 3 widths (WebP).
- `src/locale/messages.es.xlf`: labels of the gallery (for example, the strip's name).
- No new dependency; no change to CI, deployment or the Content-Security-Policy.
