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
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/01-intro-still.webp',
          alt: {
            en: 'The home page in the dark theme: a blacksmith at his anvil in a dim forge, with the heading "I build mobile and full-stack apps with Angular, from idea to store" on the left.',
            es: 'La página de inicio en el tema oscuro: un herrero junto a su yunque en una forja en penumbra, con el titular en inglés «I build mobile and full-stack apps with Angular, from idea to store» a la izquierda.',
          },
          width: 1280,
          height: 720,
        },
        caption: {
          en: 'The intro at rest: the first rendered frame and the whole heading.',
          es: 'La intro en reposo: el primer fotograma renderizado y el titular completo.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/02-second-blow.webp',
          alt: {
            en: 'The blacksmith brings the hammer down on the glowing metal; two of the three phrases of the heading are shown, under the header turned into a dark bar with a pause button.',
            es: 'El herrero baja el martillo sobre el metal incandescente; se ven dos de las tres frases del titular, bajo la cabecera convertida en una barra oscura con un botón de pausa.',
          },
          width: 1280,
          height: 720,
        },
        caption: {
          en: 'The second blow: each strike forges the next phrase of the heading.',
          es: 'El segundo golpe: cada martillazo forja la siguiente frase del titular.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/03-footer-dark.webp',
          alt: {
            en: 'The footer scene in the dark theme: a workbench with a monitor and a laptop, a brick forge with a hood, an anvil on a stump, a heap of coal, a water bucket and a tool cabinet.',
            es: 'La escena del pie en el tema oscuro: un banco de trabajo con un monitor y un portátil, una fragua de ladrillo con campana, un yunque sobre un tocón, un montón de carbón, un cubo de agua y un armario de herramientas.',
          },
          width: 1280,
          height: 352,
        },
        caption: {
          en: 'The footer in the dark theme.',
          es: 'El pie en el tema oscuro.',
        },
      },
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/04-footer-light.webp',
          alt: {
            en: 'The same footer scene in the light theme: the same pieces on a warm cream background, with a dark floor line.',
            es: 'La misma escena del pie en el tema claro: las mismas piezas sobre un fondo crema cálido, con la línea del suelo oscura.',
          },
          width: 1280,
          height: 352,
        },
        caption: {
          en: 'The same scene in the light theme.',
          es: 'La misma escena en el tema claro.',
        },
      },
    ],
  },
];
