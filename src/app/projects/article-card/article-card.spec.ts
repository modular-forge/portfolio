import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Article } from '../article';
import { ENTRIES } from '../projects.data';
import { ArticleCard } from './article-card';

const article = ENTRIES.find((entry): entry is Article => entry.type === 'article')!;

async function render(entry: Article, locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: locale }],
  });
  const fixture = TestBed.createComponent(ArticleCard);
  fixture.componentRef.setInput('article', entry);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ArticleCard', () => {
  it('labels the card as an article with its date, before the heading', async () => {
    const card = await render(article);
    const meta = card.querySelector('.meta')!;

    expect(text(meta.querySelector('.type'))).toBe('Article');
    expect(meta.querySelector('time')?.getAttribute('datetime')).toBe(article.date);
    expect(text(meta)).toBe(`Article ${article.date}`);
    expect(meta.compareDocumentPosition(card.querySelector('h3')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('names the article in a level-three heading and shows its summary', async () => {
    const card = await render(article);

    expect(text(card.querySelector('h3'))).toBe(article.title.en);
    expect(text(card.querySelector('.summary'))).toBe(article.summary.en);
  });

  it('shows the title and summary in the build language', async () => {
    const card = await render(article, 'es');

    expect(text(card.querySelector('h3'))).toBe(article.title.es);
    expect(text(card.querySelector('.summary'))).toBe(article.summary.es);
  });

  it('shows the cover and lists the technologies by name', async () => {
    const card = await render({ ...article, technologies: ['angular', 'typescript'] });

    expect(card.querySelector('app-project-cover')).not.toBeNull();
    const names = Array.from(card.querySelectorAll('.technologies li'), (item) => text(item));
    expect(names).toEqual(['Angular', 'TypeScript']);
  });

  it('reaches the article through one link only, named "Read article" and the title', async () => {
    const card = await render(article);
    const href = `/projects/${article.slug}`;
    const exposed = Array.from(card.querySelectorAll('a')).filter(
      (a) => !a.closest('[aria-hidden="true"]'),
    );

    expect(exposed.map((a) => [a.getAttribute('href'), text(a)])).toEqual([
      [href, `Read article ${article.title.en}`],
    ]);
  });

  it('makes the cover lead to the article without a keyboard stop or a second link', async () => {
    const card = await render(article);
    const link = card.querySelector('app-project-cover')!.closest('a')!;

    expect(link.getAttribute('href')).toBe(`/projects/${article.slug}`);
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows no status, store badge or external link', async () => {
    const card = await render(article);

    expect(card.querySelector('.status')).toBeNull();
    expect(card.querySelector('app-store-badges')).toBeNull();
    expect(card.querySelector('a[href^="http"]')).toBeNull();
  });
});
