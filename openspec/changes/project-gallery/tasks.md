# Tasks

## 1. Images

- [x] 1.1 Copy anvil's dark screenshots and the video thumbnail from the handoff folder into
      `public/projects/anvil/` as `01-home.webp` … `09-palette.webp` and `video.webp`, and generate
      the `-960.webp` and `-320.webp` widths of each with `ffmpeg` (design.md, "Image widths by
      naming convention"). Verify 30 files exist, the smaller ones at 960 and 320 px wide, and none
      of the light screenshots are copied

## 2. Data model and entry rules

- [x] 2.1 Add `GalleryImage`, `ProjectVideo`, `ProjectMedia` and the optional `gallery` field to
      `project.ts`, with TSDoc. Write the gallery rules in `projects.data.spec.ts` first: at most 9
      screenshots, both languages in every description, every named image present under `public/`
      in its full, `-960` and `-320` widths (via `node:fs`). Then add anvil's gallery to
      `projects.data.ts` with the descriptions from the handoff manifest verbatim and the video
      `https://youtu.be/FhcKbI_Xdoo`. Verify the data spec passes and that a malformed video URL
      fails `tsc`
- [x] 2.2 Update the "Project structure"/"Projects section" notes in `CLAUDE.md` for the new
      `gallery` field and the image-width convention; verify `npm run format:check` passes

## 3. Gallery component

- [x] 3.1 Write the spec first for a `ProjectGallery` component under `src/app/projects/`:
      - one strip button per item, video first, each named by its description (the video button by
        the "Video: {name}" text);
      - the strip named "Screenshots and video";
      - the first item has `aria-current="true"` initially;
      - clicking a button moves `aria-current` and changes the viewer while focus stays on the
        button;
      - the viewer's video is an external link (`target="_blank"`, `rel`, new-tab note) to the
        YouTube URL with the video's description and a decorative play icon;
      - a screenshot in the viewer has `srcset` with the 960w and full widths, `sizes`, `width`,
        `height` and its description;
      - strip images use the `-320` files with `loading="lazy"`;
      - texts in Spanish under the `es` locale;
      - a gallery without a video starts on the first screenshot.

      Then implement it (design.md, "Component") and verify the spec passes
- [x] 3.2 Style the viewer and strip: fixed 16:10 frame with `object-fit: contain` on a fixed dark
      background, a play icon over the video thumbnail, a single strip row scrolling sideways with
      `scroll-snap-type: x proximity`, a visible current state and `:focus-visible`, and targets of
      at least 24×24 px. Look the patterns up first with the `modern-web-guidance` skill. Verify
      `npm run lint:styles` passes

## 4. Detail page

- [x] 4.1 Update `project-detail.spec.ts` first: anvil renders the gallery and no `app-project-cover`;
      ci-web and Dianto render their cover and no gallery. Then render `<app-project-gallery>` in
      place of the cover when `project.gallery` exists. Verify the detail and home-card specs pass
      (cards unchanged)
- [x] 4.2 Run `npm run extract-i18n`, translate the new units in `src/locale/messages.es.xlf`
      ("Capturas y vídeo", "Vídeo: {name}") and verify `npm run i18n:check` passes

## 5. Verification

- [x] 5.1 Browser check with `npm start` on `/en/projects/anvil` and `/es/projects/anvil` at 390,
      768 and 1280 px, light and dark:
      - the video is the initial view and opens YouTube in a new tab;
      - clicking and keyboard (Tab, Enter, Space) change the viewer;
      - screenshots stay dark in the light theme;
      - the page height does not change between items;
      - on a phone the viewer requests the `-960` file and the strip only `-320` files;
      - no CSP errors in the console;
      - ci-web and the home cards look as before
- [x] 5.2 Check the prerendered `dist/portfolio/browser/es/projects/anvil/index.html`: it contains
      the video link, ten thumbnails and their Spanish descriptions
- [x] 5.3 Run `npm run check`, `npm run test:ci` and `npm run build`; all three must pass

## Workflow follow-up

- `code-reviewer` agent on the diff, owner's review, PR, merge after the owner's OK, archive the
  change, close PF-15 (including its step to copy the anvil files).
