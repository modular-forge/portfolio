import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Project } from '../project';
import { isProject } from '../entry';
import { ENTRIES } from '../projects.data';
import { ProjectCard } from './project-card';

const PROJECTS = ENTRIES.filter(isProject);

const anvil = PROJECTS.find(({ slug }) => slug === 'anvil')!;
const dianto = PROJECTS.find(({ slug }) => slug === 'dianto')!;

async function render(project: Project, locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LOCALE_ID, useValue: locale }],
  });
  const fixture = TestBed.createComponent(ProjectCard);
  fixture.componentRef.setInput('project', project);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ProjectCard', () => {
  it('names the project in a level-three heading and shows its status and summary', async () => {
    const card = await render(anvil);

    expect(text(card.querySelector('h3'))).toBe('anvil');
    expect(text(card.querySelector('.status'))).toBe('In development');
    expect(text(card.querySelector('.summary'))).toBe(anvil.summary.en);
  });

  it('labels the card as a project, then its status, before the heading', async () => {
    const card = await render(anvil);
    const meta = card.querySelector('.meta')!;

    expect(text(meta.querySelector('.type'))).toBe('Project');
    expect(text(meta.querySelector('.status'))).toBe('In development');
    expect(text(meta)).toBe('Project In development');
    expect(meta.compareDocumentPosition(card.querySelector('h3')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('shows the summary in the build language', async () => {
    const card = await render(anvil, 'es');

    expect(text(card.querySelector('.summary'))).toBe(anvil.summary.es);
  });

  it('shows the cover and lists the technologies by name', async () => {
    const card = await render(anvil);

    expect(card.querySelector('app-project-cover')).not.toBeNull();
    const names = Array.from(card.querySelectorAll('.technologies li'), (item) => text(item));
    expect(names).toEqual(['TypeScript', 'Node.js', 'Angular', 'Claude Code']);
  });

  it('links to the detail page with the project name in the link', async () => {
    const card = await render(anvil);
    const link = card.querySelector<HTMLAnchorElement>('a.detail')!;

    expect(link.getAttribute('href')).toBe('/projects/anvil');
    expect(text(link)).toBe('View project anvil');
  });

  it('makes the cover lead to the detail page without a second link for keyboard or screen reader', async () => {
    const card = await render(dianto);
    const cover = card.querySelector('app-project-cover')!;
    const link = cover.closest('a')!;

    expect(link.getAttribute('href')).toBe('/projects/dianto');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.getAttribute('aria-hidden')).toBe('true');
    const exposed = Array.from(card.querySelectorAll('a[href="/projects/dianto"]')).filter(
      (a) => !a.closest('[aria-hidden="true"]'),
    );
    expect(exposed.map((a) => text(a))).toEqual(['View project Dianto']);
  });

  it('links to the public source code and says it is on GitHub', async () => {
    const card = await render(anvil);
    const link = card.querySelector<HTMLAnchorElement>('a.code')!;

    expect(link.getAttribute('href')).toBe('https://github.com/modular-forge/anvil-hq');
    expect(text(link)).toBe('Source code on GitHub anvil');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('has no code, website or store link when the project has none', async () => {
    const card = await render(dianto);

    expect(card.querySelector('a.code')).toBeNull();
    expect(card.querySelector('a.web')).toBeNull();
    expect(card.querySelector('app-store-badges img')).toBeNull();
    expect(card.querySelector('a.detail')?.getAttribute('href')).toBe('/projects/dianto');
  });

  it('links to the website when the project has one', async () => {
    const card = await render({ ...dianto, links: { web: 'https://example.com' } });

    expect(card.querySelector('a.web')?.getAttribute('href')).toBe('https://example.com');
  });

  it('shows store badges when the project is in a store', async () => {
    const card = await render({
      ...dianto,
      links: { android: 'https://play.google.com/store/apps/details?id=dev.example' },
    });

    expect(card.querySelectorAll('app-store-badges img')).toHaveLength(1);
  });
});
