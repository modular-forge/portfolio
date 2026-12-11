# Proposal

## Why

The forge redesign (PF-20, PF-22, PF-24, PF-26) is the largest piece of work on the site, and the
decisions behind it are only written down in OpenSpec changes and pull requests. A visitor deciding
whether to hire the owner sees the result, but not how it was built. An article in the Projects
section, next to the products, tells that story where visitors already look. It shows how the owner
works: the motivations, the obstacles, the technical decisions and the problems met on the way.

## What Changes

- The Projects section lists articles as well as projects, in one list and one row. A label on every
  card tells which it is: "Project" or "Article", in the page's language. Article cards show their
  title, summary, technologies and a "Read article" link. They have no status, store badges or
  external links.
- Articles share the projects' detail address, `/en/projects/<slug>` and `/es/projects/<slug>`,
  prerendered in both languages. An article's page has its own view:
  - a back link to the section;
  - the label and date;
  - the title as the only level-one heading;
  - the summary and the cover;
  - the technologies;
  - the body.
- An article's body is typed data in English and Spanish: sections with a heading, made of
  paragraphs, bulleted lists, figures (a same-origin WebP image with its description and a caption)
  and short code blocks. There is no Markdown and no HTML in the data.
- The previous and next links at the end of every detail page run over the whole list, and name
  what they lead to: "Next project: …" or "Next article: …".
- The first article, "Forging the portfolio" (working title), goes at the end of the row. It covers
  the forge redesign, the blacksmith intro, the rendered footer scene and the final polish: why each
  was done, the obstacles, the technical decisions and the problems found. It is written in English
  and Spanish, with figures captured from the built site.
- The article is honest about how the scene was made. The blacksmith's reference image and the
  blacksmith and anvil models came from generative tools; the props, the rig, the lighting and the
  render were scripted in Blender. It describes only public facts, nothing about the hosting or the
  server.
- The Projects section's introduction also mentions the articles.

Out of scope:

- A separate articles section, list page, address (`/articles/…`), feed or tag filtering.
- Markdown, rich inline text (links, bold or code inside a paragraph) or HTML in article data.
- Comments, reading time, sharing buttons and a table of contents.
- New dependencies: Angular templates render the typed blocks, and figures are plain `img`
  elements.
- Any change to the Content-Security-Policy: figures are same-origin images.
- Rewriting the existing projects' texts, other than the section introduction.

## Capabilities

### New Capabilities

- `articles`: an article's page and body:
  - how the typed blocks are shown;
  - the figures and their accessibility;
  - the article entry rules;
  - the first article's subject and honesty rules.

### Modified Capabilities

- `projects`: the section lists projects and articles in one row, with a type label on every card.
  The previous and next links run over the whole list and name the entry's type. The detail
  address and its metadata also serve articles, and the entry rules cover both kinds of entry.

## Impact

- Code: `src/app/projects/`:
  - the entry types and data (`project.ts`, `projects.data.ts`, and the article's own data file);
  - the card for an article;
  - a detail route component that shows the project view or the article view;
  - the new article view;
  - the resolvers, the pager and the data spec.

  Also `app.routes.server.ts`, so articles are prerendered.
- i18n: new texts (type labels, "Read article", the article pager links, the section introduction)
  in `messages.es.xlf`. The article's own texts live in its data file, as `{ en, es }`.
- Assets: the article's figures under `public/projects/<slug>/`, each in the three gallery widths,
  captured from the production build.
- Technologies: Blender gains an entry in `technology.ts`, with its Simple Icons logo at the pinned
  version.
- Dependencies: none.
