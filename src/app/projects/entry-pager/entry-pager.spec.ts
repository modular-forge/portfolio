import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Entry } from '../entry';
import { ENTRIES } from '../projects.data';
import { EntryPager } from './entry-pager';

async function render(
  slug: string,
  locale = 'en',
  entries?: readonly Entry[],
): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: locale }],
  });
  const fixture = TestBed.createComponent(EntryPager);
  fixture.componentRef.setInput('slug', slug);
  if (entries) fixture.componentRef.setInput('entries', entries);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('EntryPager', () => {
  it('is a named navigation with the previous and the next project', async () => {
    const pager = await render('forging-the-portfolio');
    const nav = pager.querySelector('nav');

    expect(nav?.getAttribute('aria-label')).toBe('Other projects');
    expect(pager.querySelector('a.previous')?.getAttribute('href')).toBe(
      '/projects/claude-harness',
    );
    expect(text(pager.querySelector('a.previous'))).toBe('← Previous project: claude-harness');
    expect(pager.querySelector('a.next')?.getAttribute('href')).toBe('/projects/dianto');
    expect(text(pager.querySelector('a.next'))).toBe('Next project: Dianto →');
  });

  it('hides the arrows from assistive technology', async () => {
    const pager = await render('ci-web');

    expect(
      Array.from(pager.querySelectorAll('nav a span'), (span) => span.getAttribute('aria-hidden')),
    ).toEqual(['true', 'true']);
  });

  it('says the next entry is an article and names it', async () => {
    const pager = await render('claude-harness');
    const next = pager.querySelector('a.next');

    expect(next?.getAttribute('href')).toBe('/projects/forging-the-portfolio');
    expect(text(next)).toBe('Next article: Forging the portfolio →');
  });

  it('names an article by its title in the build language', async () => {
    const pager = await render('claude-harness', 'es');

    expect(text(pager.querySelector('a.next'))).toContain('Forjando el portfolio');
  });

  it('leads from the last entry back to the article, with no next link at the end', async () => {
    const pager = await render('dianto');

    expect(pager.querySelector('a.previous')?.getAttribute('href')).toBe(
      '/projects/forging-the-portfolio',
    );
    expect(text(pager.querySelector('a.previous'))).toBe(
      '← Previous article: Forging the portfolio',
    );
    expect(pager.querySelector('a.next')).toBeNull();
  });

  it('says the previous entry is an article in a list passed as input', async () => {
    const bySlug = (slug: string) => ENTRIES.filter((entry) => entry.slug === slug);
    const pager = await render('anvil', 'en', [
      ...bySlug('forging-the-portfolio'),
      ...bySlug('anvil'),
    ]);
    const previous = pager.querySelector('a.previous');

    expect(previous?.getAttribute('href')).toBe('/projects/forging-the-portfolio');
    expect(text(previous)).toBe('← Previous article: Forging the portfolio');
  });

  it('has no previous link on the first entry', async () => {
    const pager = await render('anvil');

    expect(pager.querySelector('a.previous')).toBeNull();
    expect(pager.querySelector('a.next')?.getAttribute('href')).toBe('/projects/ci-web');
  });

  it('shows nothing for a slug that is not in the list', async () => {
    expect((await render('anvi')).querySelector('nav')).toBeNull();
  });
});
