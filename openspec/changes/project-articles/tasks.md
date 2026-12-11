## 1. Entries model and data

- [x] 1.1 In `projects.data.spec.ts` first, write the entry rules of design.md §7:
      - the order of anvil, ci-web and Dianto, then the article;
      - unique slugs across both kinds, dates and both languages;
      - every section with a heading and blocks, every list with items, and every figure's three
        files.

      Then add `type` to `Project`, the `Article` types (`article.ts`), `Entry` and the `ENTRIES`
      list (renamed from `PROJECTS`, every use updated). Add a placeholder article whose body module
      has one short section, so the code paths exist before the text is written. Done when the data
      spec and the existing specs pass.
- [x] 1.2 Update `CLAUDE.md` ("Projects section") for entries, articles, the body module and the
      figure convention. Done when it matches the code.

## 2. Cards and the row

- [x] 2.1 Write the specs first, then implement:
      - `project-card.spec.ts`: the "Project" label before the status;
      - a new `article-card.spec.ts`: the label, date, title (`h3`), summary, technologies, a
        single "Read article *title*" link, the cover link hidden from assistive technology, and
        no status, badges or external links.

      Add `typeLabel` to `project-labels.ts`. Done when both specs pass.
- [x] 2.2 `ProjectsCarousel` and `ProjectsSection` take `entries`. Write the spec first: the card
      per type, slide labels "n of 4", and the resting announcement "Project n of m" or "Article n
      of m". Update the section's introduction text. Run `npm run extract-i18n` and translate the
      new units. Done when the specs and `npm run i18n:check` pass.

## 3. Detail pages

- [ ] 3.1 Write the specs first, then implement `EntryPage` (`entry-page/`) and the route:
      - the resolvers: `entry`, `body`, and the title and description for both kinds;
      - the three views (project, article, not found) and the `noindex` tag only when not found;
      - `app.routes.server.ts` prerendering `ENTRIES`.

      Move the not-found branch out of `ProjectDetail` and adjust its spec. Done when the
      resolvers, `EntryPage` and `ProjectDetail` specs pass.
- [ ] 3.2 Write the spec first, then implement `EntryPager`: the previous and next links over
      `ENTRIES`, with texts by the target's type. `ProjectDetail` uses it. Done when its spec passes
      and the two existing pager units keep their ids (no new Spanish target for them in
      `extract-i18n`).
- [ ] 3.3 Write the spec first, then implement `ArticleDetail`:
      - the meta row, the `h1`, the summary, the cover and the technologies;
      - one `section` per article section with its `h2`;
      - paragraphs, lists, figures (`srcset`, `sizes`, `width` and `height`, lazy, `alt`,
        `figcaption`) and code blocks (focusable scroll container, line breaks kept);
      - the pager.

      Look the patterns up with `modern-web-guidance` first. Done when the spec passes and, in the
      browser, the placeholder article has no horizontal scroll at 320 px.

## 4. The article

- [ ] 4.1 Capture the figures from the production build (design.md §5) and save each in the three
      widths under `public/projects/forging-the-portfolio/`. Add Blender to `technology.ts` with its
      Simple Icons path at the pinned version. Done when the data spec finds every file and the
      owner approves the figures.
- [ ] 4.2 Write the English article in its body module, following design.md §8. It must follow the
      honesty and public-facts requirements of the `articles` spec. Show it to the owner on the
      built page. Done when the owner approves the English text.
- [ ] 4.3 Write the Spanish text of every block, then show it to the owner. Done when the owner
      approves it and the data spec passes.

## 5. Integration

- [ ] 5.1 Run `npm start` and go through `/en/` and `/es/`:
      - both themes, at 320, 390, 768, 1024, 1440 and 1920 px;
      - the row with four cards and their labels;
      - the article's card, page, figures and code blocks;
      - the pager from Dianto to the article and back;
      - an unknown slug, and the page with JavaScript off;
      - keyboard focus, no layout shift, no horizontal scroll and no CSP error;
      - the home page's bundle not carrying the article's body.

      Fix what fails in the group that owns it.
- [ ] 5.2 Run `npm run check`, `npm run test:ci` and `npm run build`. All three must pass.

## Workflow follow-up

- PR, then `/opsx:archive project-articles` after the merge; close PF-25 with the PR as evidence.
