import { TechnologyId } from '../technology/technology';
import { GalleryImage, Localized, ProjectCover } from './project';

/** A paragraph of plain text, rendered with interpolation (no HTML, no Markdown). */
interface ParagraphBlock {
  readonly type: 'paragraph';
  readonly text: Localized;
}

/** A bulleted list: one plain text per item. */
interface ListBlock {
  readonly type: 'list';
  readonly items: readonly Localized[];
}

/**
 * An image in the flow of the text with its caption. `image` follows the gallery convention: a
 * WebP under `public/projects/<slug>/` with its `-960` and `-320` widths beside it (`gallery.ts`).
 */
interface FigureBlock {
  readonly type: 'figure';
  readonly image: GalleryImage;
  readonly caption: Localized;
}

/** A short code excerpt, shown as written: not translated, line breaks kept. */
interface CodeBlock {
  readonly type: 'code';
  readonly code: string;
  /** What the excerpt shows, such as the file it comes from. */
  readonly label?: Localized;
}

/** One block of an article's body. */
type ArticleBlock = ParagraphBlock | ListBlock | FigureBlock | CodeBlock;

/** A section of an article's body: a level-two heading and its blocks. */
export interface ArticleSection {
  readonly heading: Localized;
  readonly blocks: readonly ArticleBlock[];
}

/**
 * An article of the projects list (`projects.data.ts`). The list holds only the card fields; the
 * body lives in its own module (`articles/<slug>.article.ts`), loaded with the article's page so it
 * does not weigh on the home page.
 */
export interface Article {
  readonly type: 'article';
  /** URL segment of the article's page: lowercase letters, digits and hyphens. */
  readonly slug: string;
  readonly title: Localized;
  /** One or two sentences: card text and meta description of the article's page. */
  readonly summary: Localized;
  /** Publication month, `YYYY-MM`. */
  readonly date: string;
  readonly technologies: readonly TechnologyId[];
  /** Cover of the card and of the article's page. */
  readonly cover: ProjectCover;
  /** Loads the sections of the body, in reading order. */
  readonly body: () => Promise<readonly ArticleSection[]>;
}
