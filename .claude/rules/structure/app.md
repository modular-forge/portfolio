---
paths:
  - 'src/app/**'
---

# Structure of `src/app/`

Where code goes and what may import what. The tree is in CLAUDE.md, "Project structure"; keep
both in step.

- **App shell** (`app.ts`, `app.routes.ts`, `app.routes.server.ts`): wires the folders together
  and stays thin; pages load lazily from their own folder. `app.config*.ts` is read-only for
  Claude (CLAUDE.md).
- **Section features** (`experience/`, `education/`, `projects/`, `contact/`): one per home
  section, with its components, typed data, labels and specs together. A section never imports
  another section's components. Data that the site shows lives in the typed data file of the
  section that owns it, not in templates.
- **`projects/`** also holds the entry pages (`projects/<slug>`) and two helpers other sections
  reuse: `localized.ts` (`injectLocalized()`, `injectLocale()`) and the `Localized` type in
  `project.ts`. Those are the only `projects/` files another section may import.
- **`home/`**: the home page. It composes the section components in page order and owns the
  hero; it is the only folder that imports section components.
- **Shared folders**, imported by any section, never importing a section's components:
  - `i18n/`: locales, page metadata and the language switcher.
  - `technology/`: technology names, logos and the badge.
  - `layout/`: the site header and footer, section navigation, theme and motion toggles, the
    forge scenes (`forge-scene`, `ambient-sparks`) and reusable pieces (`external-link`,
    `sparks`, `page-hidden`). It may read data from
    `contact/contact.ts` and use `i18n/`.
- What two sections need goes to the shared folder that owns that concern. Before creating a
  folder that is not in this list (such as `shared/` or `core/`), stop and ask; the structure is a
  decision of the project, recorded in OpenSpec.
