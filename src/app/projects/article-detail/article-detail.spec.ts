import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Article, ArticleSection } from '../article';
import { ENTRIES } from '../projects.data';
import { ArticleDetail } from './article-detail';

const ARTICLE = ENTRIES.find((entry): entry is Article => entry.type === 'article')!;
const BEFORE_ARTICLE = ENTRIES[ENTRIES.indexOf(ARTICLE) - 1];

/** A body with every kind of block, so the spec does not depend on the article's text. */
const SECTIONS: readonly ArticleSection[] = [
  {
    heading: { en: 'Why a forge', es: 'Por qué una forja' },
    blocks: [
      { type: 'paragraph', text: { en: 'First paragraph.', es: 'Primer párrafo.' } },
      {
        type: 'list',
        items: [
          { en: 'One', es: 'Uno' },
          { en: 'Two', es: 'Dos' },
        ],
      },
    ],
  },
  {
    heading: { en: 'The intro', es: 'La intro' },
    blocks: [
      {
        type: 'figure',
        image: {
          image: 'projects/forging-the-portfolio/intro.webp',
          alt: { en: 'The blacksmith at the anvil.', es: 'El herrero en el yunque.' },
          width: 1600,
          height: 1000,
        },
        caption: { en: 'The still frame.', es: 'El fotograma fijo.' },
      },
      {
        type: 'code',
        code: 'const a = 1;\nconst b = 2;',
        label: { en: 'Two lines', es: 'Dos líneas' },
      },
    ],
  },
];

async function render(locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: locale }],
  });
  const fixture = TestBed.createComponent(ArticleDetail);
  fixture.componentRef.setInput('article', { ...ARTICLE, technologies: ['angular', 'typescript'] });
  fixture.componentRef.setInput('sections', SECTIONS);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ArticleDetail', () => {
  it('links back to the projects section', async () => {
    const back = (await render()).querySelector('a.back');

    expect(back?.getAttribute('href')).toBe('/#projects');
    expect(text(back)).toBe('← All projects');
  });

  it('shows the "Article" label and the date above the title, the only level-one heading', async () => {
    const page = await render();
    const meta = page.querySelector('.meta')!;

    expect(text(meta.querySelector('.type'))).toBe('Article');
    expect(meta.querySelector('time')?.getAttribute('datetime')).toBe(ARTICLE.date);
    expect(Array.from(page.querySelectorAll('h1'), (h) => text(h))).toEqual([ARTICLE.title.en]);
    expect(meta.compareDocumentPosition(page.querySelector('h1')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('shows the summary, the cover and the technologies', async () => {
    const page = await render();

    expect(text(page.querySelector('.summary'))).toBe(ARTICLE.summary.en);
    expect(page.querySelector('app-project-cover')).not.toBeNull();
    expect(Array.from(page.querySelectorAll('.technologies li'), (li) => text(li))).toEqual([
      'Angular',
      'TypeScript',
    ]);
  });

  it('shows one section per article section, labelled by its level-two heading, in order', async () => {
    const sections = Array.from((await render()).querySelectorAll('.body > section'));

    expect(sections.map((section) => text(section.querySelector('h2')))).toEqual([
      'Why a forge',
      'The intro',
    ]);
    for (const section of sections) {
      const heading = section.querySelector('h2')!;
      expect(heading.id).not.toBe('');
      expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    }
  });

  it('has the title and the section headings as its only headings', async () => {
    const headings = (await render()).querySelectorAll('h1, h2, h3, h4, h5, h6');

    expect(Array.from(headings, (h) => `${h.localName} ${text(h)}`)).toEqual([
      `h1 ${ARTICLE.title.en}`,
      'h2 Why a forge',
      'h2 The intro',
    ]);
  });

  it('shows paragraphs and bulleted lists', async () => {
    const first = (await render()).querySelector('.body > section')!;

    expect(text(first.querySelector('p'))).toBe('First paragraph.');
    expect(Array.from(first.querySelectorAll('ul > li'), (li) => text(li))).toEqual(['One', 'Two']);
  });

  it('shows a figure that reserves its space, loads lazily and offers smaller widths', async () => {
    const figure = (await render()).querySelector('.body figure')!;
    const img = figure.querySelector('img')!;

    expect(img.getAttribute('src')).toBe('projects/forging-the-portfolio/intro.webp');
    expect(img.getAttribute('srcset')).toBe(
      'projects/forging-the-portfolio/intro-320.webp 320w, ' +
        'projects/forging-the-portfolio/intro-960.webp 960w, ' +
        'projects/forging-the-portfolio/intro.webp 1600w',
    );
    expect(img.getAttribute('sizes')).toBe('(min-width: 75rem) 69rem, 100vw');
    expect(img.getAttribute('width')).toBe('1600');
    expect(img.getAttribute('height')).toBe('1000');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.hasAttribute('fetchpriority')).toBe(false);
    expect(img.getAttribute('alt')).toBe('The blacksmith at the anvil.');
    expect(text(figure.querySelector('figcaption'))).toBe('The still frame.');
    expect(img.compareDocumentPosition(figure.querySelector('figcaption')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('shows a code block as written, with its label', async () => {
    const code = (await render()).querySelector('.body app-article-code')!;

    expect(code.querySelector('pre > code')?.textContent).toBe('const a = 1;\nconst b = 2;');
    expect(text(code.querySelector('.label'))).toBe('Two lines');
    expect(code.querySelector('.scroll')?.getAttribute('aria-labelledby')).toBe(
      code.querySelector('.label')?.id,
    );
  });

  it('shows every text in the build language, and the code as written', async () => {
    const page = await render('es');

    expect(text(page.querySelector('h1'))).toBe(ARTICLE.title.es);
    expect(text(page.querySelector('.summary'))).toBe(ARTICLE.summary.es);
    expect(Array.from(page.querySelectorAll('.body h2'), (h) => text(h))).toEqual([
      'Por qué una forja',
      'La intro',
    ]);
    expect(text(page.querySelector('.body p'))).toBe('Primer párrafo.');
    expect(Array.from(page.querySelectorAll('.body li'), (li) => text(li))).toEqual(['Uno', 'Dos']);
    expect(page.querySelector('.body img')?.getAttribute('alt')).toBe('El herrero en el yunque.');
    expect(text(page.querySelector('.body figcaption'))).toBe('El fotograma fijo.');
    expect(text(page.querySelector('app-article-code .label'))).toBe('Dos líneas');
    expect(page.querySelector('app-article-code code')?.textContent).toBe(
      'const a = 1;\nconst b = 2;',
    );
  });

  it('ends with the links to the previous and the next entry', async () => {
    const page = await render();

    expect(page.querySelector('article > app-entry-pager:last-child')).not.toBeNull();
    expect(page.querySelector('a.previous')?.getAttribute('href')).toBe(
      `/projects/${BEFORE_ARTICLE.slug}`,
    );
  });

  it('shows no project status, store badge or external link', async () => {
    const page = await render();

    expect(page.querySelector('.status')).toBeNull();
    expect(page.querySelector('app-store-badges')).toBeNull();
    expect(page.querySelector('a[href^="http"]')).toBeNull();
  });
});
