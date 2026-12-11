import { DOCUMENT, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Project } from '../project';
import { isProject } from '../entry';
import { ENTRIES } from '../projects.data';
import { ProjectDetail } from './project-detail';

const PROJECTS = ENTRIES.filter(isProject);

const [anvil, ciWeb, dianto] = PROJECTS;

async function render(project: Project | null, locale = 'en'): Promise<HTMLElement> {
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

function robots(): string | null {
  return (
    TestBed.inject(DOCUMENT).head.querySelector('meta[name="robots"]')?.getAttribute('content') ??
    null
  );
}

describe('ProjectDetail', () => {
  afterEach(() => TestBed.inject(DOCUMENT).head.querySelector('meta[name="robots"]')?.remove());

  it('links back to the projects section', async () => {
    const back = (await render(ciWeb)).querySelector('a.back');

    expect(back?.getAttribute('href')).toBe('/#projects');
    expect(text(back)).toBe('← All projects');
  });

  it('shows status, date and kind above the name, the only level-one heading', async () => {
    const page = await render(ciWeb);

    expect(text(page.querySelector('.status'))).toBe('Published');
    expect(text(page.querySelector('.meta'))).toContain('2026-10 · Developer tool');
    expect(page.querySelectorAll('h1')).toHaveLength(1);
    expect(text(page.querySelector('h1'))).toBe('ci-web');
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

  it('links to the previous and the next project', async () => {
    const page = await render(ciWeb);

    expect(page.querySelector('a.previous')?.getAttribute('href')).toBe('/projects/anvil');
    expect(text(page.querySelector('a.previous'))).toContain('anvil');
    expect(page.querySelector('a.next')?.getAttribute('href')).toBe('/projects/dianto');
  });

  it('has no previous link on the first project and no next link on the last', async () => {
    expect((await render(anvil)).querySelector('a.previous')).toBeNull();
    TestBed.resetTestingModule();
    expect((await render(dianto)).querySelector('a.next')).toBeNull();
  });

  it('lets search engines index a project page shown after a not-found one', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ProjectDetail);
    fixture.componentRef.setInput('project', null);
    await fixture.whenStable();
    fixture.componentRef.setInput('project', anvil);
    await fixture.whenStable();

    expect(robots()).toBeNull();
  });

  it('removes the noindex tag when the visitor leaves the not-found page', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ProjectDetail);
    fixture.componentRef.setInput('project', null);
    await fixture.whenStable();
    fixture.destroy();

    expect(robots()).toBeNull();
  });

  it('says the project was not found, links to the list and asks not to be indexed', async () => {
    const page = await render(null);

    expect(text(page.querySelector('h1'))).toBe('Project not found');
    expect(page.querySelector('.not-found a')?.getAttribute('href')).toBe('/#projects');
    expect(page.querySelector('.summary')).toBeNull();
    expect(robots()).toBe('noindex');
  });
});
