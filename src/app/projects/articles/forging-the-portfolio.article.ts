import { ArticleSection } from '../article';

/**
 * Body of "Forging the portfolio", in reading order. Loaded only by the article's page (see
 * `body` in `projects.data.ts`).
 */
export const SECTIONS: readonly ArticleSection[] = [
  {
    heading: { en: 'Why a forge', es: 'Por qué una forja' },
    blocks: [
      {
        type: 'paragraph',
        text: {
          en: 'The article is being written.',
          es: 'El artículo se está escribiendo.',
        },
      },
    ],
  },
];
