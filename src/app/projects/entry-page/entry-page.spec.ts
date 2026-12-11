import { DOCUMENT } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ArticleSection } from '../article';
import { Entry } from '../entry';
import { ENTRIES } from '../projects.data';
import { SECTIONS } from '../articles/forging-the-portfolio.article';
import { EntryPage } from './entry-page';

function entry(slug: string): Entry {
  const found = ENTRIES.find((candidate) => candidate.slug === slug);
  if (!found) throw new Error(`No entry ${slug}`);
  return found;
}

async function render(
  shown: Entry | null,
  body: readonly ArticleSection[] | null = null,
): Promise<{ page: HTMLElement; fixture: ComponentFixture<EntryPage> }> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(EntryPage);
  fixture.componentRef.setInput('entry', shown);
  fixture.componentRef.setInput('body', body);
  await fixture.whenStable();
  return { page: fixture.nativeElement as HTMLElement, fixture };
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

function robots(): string | null {
  return (
    TestBed.inject(DOCUMENT).head.querySelector('meta[name="robots"]')?.getAttribute('content') ??
    null
  );
}

describe('EntryPage', () => {
  afterEach(() => TestBed.inject(DOCUMENT).head.querySelector('meta[name="robots"]')?.remove());

  it('shows the project view for a project, open to search engines', async () => {
    const { page } = await render(entry('ci-web'));

    expect(page.querySelector('app-project-detail')).not.toBeNull();
    expect(page.querySelector('app-article-detail')).toBeNull();
    expect(text(page.querySelector('h1'))).toBe('ci-web');
    expect(robots()).toBeNull();
  });

  it('shows the article view with its body for an article, open to search engines', async () => {
    const { page } = await render(entry('forging-the-portfolio'), SECTIONS);

    expect(page.querySelector('app-article-detail')).not.toBeNull();
    expect(page.querySelector('app-project-detail')).toBeNull();
    expect(text(page.querySelector('h1'))).toBe('Forging the portfolio');
    expect(page.querySelectorAll('.body section')).toHaveLength(SECTIONS.length);
    expect(robots()).toBeNull();
  });

  it('shows an article whose body is missing without sections rather than failing', async () => {
    const { page } = await render(entry('forging-the-portfolio'), null);

    expect(text(page.querySelector('h1'))).toBe('Forging the portfolio');
    expect(page.querySelectorAll('.body section')).toHaveLength(0);
  });

  it('says the project was not found, links to the list and asks not to be indexed', async () => {
    const { page } = await render(null);

    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(text(page.querySelector('h1'))).toBe('Project not found');
    expect(page.querySelector('.not-found a')?.getAttribute('href')).toBe('/#projects');
    expect(page.querySelector('app-project-detail, app-article-detail')).toBeNull();
    expect(robots()).toBe('noindex');
  });

  it('lets search engines index an entry shown after a not-found one', async () => {
    const { fixture } = await render(null);
    fixture.componentRef.setInput('entry', entry('anvil'));
    await fixture.whenStable();

    expect(robots()).toBeNull();
  });

  it('removes the noindex tag when the visitor leaves the not-found page', async () => {
    const { fixture } = await render(null);
    fixture.destroy();

    expect(robots()).toBeNull();
  });
});
