# Design

## Context

- See proposal.md for why, and the `articles` and `projects` deltas for the required behaviour.
- Today the Projects section works like this:
  - `PROJECTS` (`projects.data.ts`) is a typed list of `Project`.
  - `ProjectsSection` passes it to `ProjectsCarousel`, which renders one `ProjectCard` per entry.
    The carousel announces "Project n of m" when it comes to rest.
  - The route `projects/:slug` lazy-loads `ProjectDetail`. Through component input binding it gets
    `project` from `projectResolver`, and the title and description from their resolvers.
  - `ProjectDetail` also holds the "not found" view, its `noindex` tag, and the previous and next
    links, named "Previous project" and "Next project".
  - `app.routes.server.ts` prerenders one page per `PROJECTS` slug.
- Gallery images follow one convention: a full-width WebP plus `-960` and `-320` beside it
  (`gallery.ts`). `projects.data.spec.ts` checks that the three files exist.
- Constraints:
  - a static prerender;
  - same-origin assets only, with no inline script (CSP);
  - Baseline Widely available and WCAG 2.2 AA;
  - Angular i18n, with data texts as `{ en, es }`;
  - no `innerHTML`;
  - no new dependency.

## Goals / Non-Goals

**Goals:**

- One list drives the row, the prerender and the pager, so adding an article is a data change, as
  adding a project is.
- An article's long body does not weigh on the home page: the cards need only the card fields.
- The project view and its tests change as little as possible.

**Non-Goals:**

- A generic content system. The block types are the four the owner chose, and nothing else.
- Sharing the gallery viewer with articles: figures are plain images in the flow of the text.

## Decisions

### 1. One list of entries, told apart by `type`

- `Project` gains `type: 'project'`. A new `Article` (`article.ts`) has the following fields:
  - `type: 'article'`, `slug`, `date` and `technologies`;
  - `title` and `summary`, both `Localized` (unlike a project's name, a title is translated);
  - `cover`, which reuses `ProjectCover`;
  - `body`, a loader that returns the sections (decision 2).
- `Entry = Project | Article`. The list is renamed from `PROJECTS` to `ENTRIES`, so no reader
  mistakes it for projects only, and every use is updated. The article goes last.
- Templates and code narrow on `entry.type`. The compiler checks that each branch reads only its own
  fields.
- Alternatives considered:
  - **Telling them apart by the presence of a field** (`'sections' in entry`): rejected, because it
    is implicit, and a later optional field could break it.
  - **A second list of articles merged for display**: rejected, because it gives two sources of
    order, and the owner wants one row with the article at the end.

### 2. The body loads with the article's page, not with the home page

- The `ENTRIES` row holds only the card fields. The body lives in its own module,
  `articles/<slug>.article.ts`, and `body` is `() => import('./articles/<slug>.article').then(…)`.
  The bundler emits that module as a separate chunk, used only by the detail route.
- A resolver (`entryBodyResolver`) awaits the loader for an article and returns `null` for a
  project.
  - At prerender time the router waits for resolvers, so the prerendered HTML holds the whole body.
  - In the browser, the first navigation also resolves before the page hydrates. It fetches the
    small chunk.
- Rejected: importing the body with the list. The article's two languages and their figures' data
  are several times larger than all the projects together, and they would grow the home page's
  bundle for every visitor.

### 3. Body blocks

- `ArticleSection` has a `heading` (`Localized`) and `blocks`. `ArticleBlock` is a union on `type`:
  - `paragraph`: `text: Localized`;
  - `list`: `items: Localized[]`;
  - `figure`: `image: GalleryImage` (image, alt, width, height) and `caption: Localized`;
  - `code`: `code: string`, not translated, and an optional `label: Localized` naming what it shows.
- The texts are plain strings rendered with interpolation, so Angular escapes them. Line breaks in
  code come from the string and are kept by `pre`.
- Rejected: Markdown with a parser. It needs a dependency, and `innerHTML` with sanitising, which
  the project's rules forbid.

### 4. Components

- **`EntryPage`** (new, `entry-page/`) is the component of the `projects/:slug` route. It takes
  `entry` and `body` from the resolvers and shows one of three views:
  - `ProjectDetail` for a project;
  - `ArticleDetail` for an article;
  - the "not found" view, which moves here from `ProjectDetail` together with its `noindex` effect.

  `ProjectDetail` keeps its input and markup, minus the not-found branch and the pager.
- **`ArticleDetail`** (new) shows the article in this order:
  - the back link;
  - a meta row with the "Article" label and the date;
  - the `h1` title and the summary;
  - the cover, eager like a project's cover;
  - the technologies;
  - the body: one `section` per article section, labelled by its `h2`.

  Each block type renders as follows:
  - a paragraph is a `p`;
  - a list is a `ul`;
  - a figure is a `figure` with an `img` and a `figcaption`;
  - a code block is a `pre` with a `code` inside, in a focusable scroll container.

  Text runs at the reading measure. Figures and code may take the wider content width.
- **`EntryPager`** (new) holds the previous and next links. Both detail views use it. Each link's
  text depends on the target's type: "Previous project: …" or "Previous article: …", with the
  same pattern for next. The four texts are separate `$localize` units, so each translation reads
  naturally. The two existing project units keep their ids, and their Spanish translations stay
  valid.
- **`ArticleCard`** (new) mirrors `ProjectCard` with the article's fields. It has:
  - the cover link, which is hidden from assistive technology and has `tabindex="-1"`;
  - the meta line with the label and the date;
  - the `h3` title, the summary and the technologies;
  - one "Read article *title*" link.

  `ProjectCard` gains the "Project" label before its status.
- **`ProjectsCarousel`** takes `entries` and renders the matching card per `type`. Its resting
  announcement names the type: "Project n of m" or "Article n of m", as two `$localize` units. Its
  slide labels stay "n of m".
- The type labels are `$localize` texts in `project-labels.ts` (`typeLabel(type)`), next to the
  status and kind labels.

### 5. Figures

- **Files:** under `public/projects/<slug>/`, in the gallery's three widths (`resized()` and
  `GALLERY_WIDTHS`), so the existing size convention and the files check carry over.
- **Markup:** `img` with `srcset` (320, 960 and full width), `sizes` matching the figure's column,
  `width` and `height`, `loading="lazy"`, `decoding="async"` and the `alt` text. The `figcaption`
  follows the image.
- **Captures:** made from the production build (`npm start`) in Chrome, in the dark theme, at sizes
  that show the point of each figure. The screenshot is encoded to WebP in the same headless Chrome
  through a canvas, and drawn again at 960 and 320 px. Like the gallery images, this is done once
  and the files are committed. The capture script stays outside the repository, and no new tool is
  needed.
- **Planned figures** (final list in the article task, reviewed by the owner):
  - the intro's still frame with the heading;
  - a strike with its phrase;
  - the footer scene in both themes;
  - the scrolled header over the intro.

### 6. Routes, resolvers and prerender

- The `projects/:slug` route loads `EntryPage`, with these resolvers:
  - `entry`, the entry or `null`;
  - `body`, the article's sections or `null`;
  - `title`, the project's name or the article's title in the page's language, plus the owner's
    name;
  - `description`, the summary.
- `getPrerenderParams` maps `ENTRIES`, so the article is prerendered in both locale builds. An
  unknown slug still falls back to the client-side "not found" view.

### 7. Data checks

`projects.data.spec.ts` covers every entry:

- the order: anvil, ci-web and Dianto, then the article;
- a unique slug across both kinds, and the `YYYY-MM` date;
- both languages in every text;
- the article's body, loaded with `await entry.body()`:
  - every section has a heading and at least one block;
  - every list has at least one item;
  - every figure's three files exist.

The project-only rules (links and private repositories) apply to projects only.

### 8. The article

- **Working title:** "Forging the portfolio" / "Forjando el portfolio". Slug:
  `forging-the-portfolio`, dated `2026-12`.
- **Sources:**
  - the archived changes `forge-redesign`, `blacksmith-hero-intro`, `footer-forge-render` and
    `forge-polish`;
  - pull requests #47, #49, #51 and #54.
- **Outline:**
  1. Why a forge: the name, and the references taken as inspiration only.
  2. The palette, the type and the motion rules: the dark-first theme, the sparks and the motion
     toggle.
  3. The blacksmith intro:
     - rendered frames instead of real-time 3D;
     - the generated character and anvil;
     - the scripted rig, props, lighting and render;
     - the scroll-driven player, the heading forged one phrase per blow, and the still fallback.
  4. The footer in 3D: one transparent render per piece and per theme, and the shadow drawn by the
     page. The hydration bug it uncovered (PF-23) and its build check.
  5. The final polish: the footer order, the sticky header that turns dark over the intro, the
     shorter run-up and the intro's sparks. (The larger framing on tablets and desktops was
     reverted before the article was published, so the article leaves it out.)
  6. What it taught: limits measured in the browser, budgets, and checks that fail the build.
- **Code blocks:** a few short excerpts, such as the hydration provider line and the piecewise
  `frameAt`, quoted from the repository.
- **Honesty and public facts:** see the `articles` requirements. Tools are named as the licence
  record names them (`public/forge-intro/README.md`).
- **Review:** the English text and the figures go to the owner first, then the Spanish text. This is
  PF-25's review step.

## Risks / Trade-offs

- **The article goes stale as the site changes** → It is dated and tells the story up to PF-26. It
  is not documentation of the current code.
- **A large data file in two languages is hard to review** → Each section is a separate block of
  the module, in reading order. The owner reviews the rendered page, not the file.
- **The lazy body chunk fails to load in the browser** → The navigation fails as any lazy route
  would. A prerendered visit already has the body in its HTML.
- **A focusable code block adds tab stops** → Only blocks that scroll get the focus. Short excerpts
  fit at 320 px when possible.
- **Figures add page weight** → They load lazily at the width the screen needs. They live only on
  the article's page.

## Migration Plan

No URL changes. The existing project pages keep their addresses and content. Rollback is reverting
the merge.

## Open Questions

- The final title, the figure list and the code excerpts. They are settled with the owner in the
  article review, and change neither the specs nor the tasks.
