import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Project } from '../project';
import { isProject } from '../entry';
import { ENTRIES } from '../projects.data';
import { ProjectDetail } from './project-detail';

const PROJECTS = ENTRIES.filter(isProject);

const bySlug = (slug: string) => PROJECTS.find((project) => project.slug === slug)!;
const anvil = bySlug('anvil');
const ciWeb = bySlug('ci-web');
const claudeHarness = bySlug('claude-harness');
const dianto = bySlug('dianto');

async function render(project: Project, locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: locale }],
  });
  const fixture = TestBed.createComponent(ProjectDetail);
  fixture.componentRef.setInput('project', project);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ProjectDetail', () => {
  it('links back to the projects section', async () => {
    const back = (await render(ciWeb)).querySelector('a.back');

    expect(back?.getAttribute('href')).toBe('/#projects');
    expect(text(back)).toBe('← All projects');
  });

  it('shows the published status in the eyebrow and one h1', async () => {
    const page = await render(ciWeb);

    const status = page.querySelector('header app-project-eyebrow .status');
    expect(text(status)).toBe('Published');
    expect(status?.classList.contains('published')).toBe(true);
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(text(page.querySelector('h1'))).toBe('ci-web');
  });

  it('opens the header with an eyebrow of kind, status and platforms, with no type tag', async () => {
    const page = await render(dianto);

    const eyebrow = page.querySelector('header app-project-eyebrow p.eyebrow');
    expect(text(eyebrow).replace(/ · /g, '|')).toBe('Mobile app|In development|Android|iOS');
    expect(text(eyebrow)).not.toContain('Project');
    const heading = page.querySelector('h1');
    expect(
      eyebrow!.compareDocumentPosition(heading!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(page.querySelector('p.meta')).toBeNull();
  });

  it('shows the facts after the summary and before the store badges', async () => {
    const page = await render(dianto);

    const facts = page.querySelector('app-project-facts dl.facts');
    const pairs = Array.from(facts!.querySelectorAll(':scope > div'), (group) => [
      text(group.querySelector('dt')),
      text(group.querySelector('dd')),
    ]);
    expect(pairs).toEqual([
      ['Since', '2025-10'],
      ['Code', 'Private'],
    ]);
    const summary = page.querySelector('.summary')!;
    const badges = page.querySelector('app-store-badges')!;
    const host = facts!.closest('app-project-facts')!;
    expect(summary.compareDocumentPosition(host) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(host.compareDocumentPosition(badges) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows the date and the kind once each on the page', async () => {
    const page = await render(dianto);

    const content = text(page);
    expect(content.split('2025-10')).toHaveLength(2);
    expect(content.split('Mobile app')).toHaveLength(2);
  });

  it('shows the summary, the cover and the description in the build language', async () => {
    const page = await render(dianto, 'es');

    expect(text(page.querySelector('.summary'))).toBe(dianto.summary.es);
    expect(page.querySelector('app-project-cover')).not.toBeNull();
    const paragraphs = Array.from(page.querySelectorAll('.description p'), (p) => text(p));
    expect(paragraphs).toEqual(dianto.description.map(({ es }) => es));
  });

  it('shows the gallery in place of the cover when the project has one', async () => {
    const page = await render(anvil);

    expect(page.querySelector('app-project-gallery')).not.toBeNull();
    expect(page.querySelector('app-project-cover')).toBeNull();
  });

  it.each([ciWeb, dianto])('keeps the cover of $slug, which has no gallery', async (project) => {
    const page = await render(project);

    expect(page.querySelector('app-project-cover')).not.toBeNull();
    expect(page.querySelector('app-project-gallery')).toBeNull();
  });

  it('lists the technologies and the public links', async () => {
    const page = await render(anvil);

    const names = Array.from(page.querySelectorAll('.technologies li'), (item) => text(item));
    expect(names).toEqual(['TypeScript', 'Node.js', 'Angular', 'Claude Code']);
    const code = page.querySelector('.links a.code');
    expect(code?.getAttribute('href')).toBe('https://github.com/modular-forge/anvil-hq');
    expect(text(code)).toBe('Source code on GitHub');
  });

  it('has no links section and no store badges for a project without links', async () => {
    const page = await render(dianto);

    expect(page.querySelector('.links')).toBeNull();
    expect(page.querySelector('app-store-badges img')).toBeNull();
  });

  it('shows the website and store badges when the project has them', async () => {
    const page = await render({
      ...dianto,
      links: {
        web: 'https://example.com',
        ios: 'https://apps.apple.com/app/id123456789',
      },
    });

    expect(page.querySelector('.links a.web')?.getAttribute('href')).toBe('https://example.com');
    expect(page.querySelectorAll('app-store-badges img')).toHaveLength(1);
  });

  it('ends with the link to the previous entry, and no next link on the last one', async () => {
    const page = await render(dianto);

    expect(page.querySelector('article > app-entry-pager:last-child')).not.toBeNull();
    expect(page.querySelector('a.previous')?.getAttribute('href')).toBe(
      '/projects/forging-the-portfolio',
    );
    expect(page.querySelector('a.next')).toBeNull();
  });

  it('says the next entry is an article and names it', async () => {
    const page = await render(claudeHarness);

    expect(text(page.querySelector('a.next'))).toBe('Next article: Forging the portfolio →');
  });
});
