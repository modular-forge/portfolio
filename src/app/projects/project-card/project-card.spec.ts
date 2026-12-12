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
    const eyebrow = card.querySelector('app-project-eyebrow p.eyebrow')!;

    expect(text(eyebrow.querySelector('.type'))).toBe('Project');
    expect(text(eyebrow.querySelector('.status'))).toBe('In development');
    expect(eyebrow.compareDocumentPosition(card.querySelector('h3')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('replaces the old meta line with the eyebrow', async () => {
    const card = await render(anvil);

    expect(card.querySelector('p.meta')).toBeNull();
    expect(card.querySelector('app-project-eyebrow p.eyebrow')).not.toBeNull();
  });

  it.each([
    ['Dianto', dianto, ['Project', 'Mobile app', 'In development', 'Android', 'iOS']],
    ['anvil', anvil, ['Project', 'Developer tool', 'In development', 'CLI', 'Claude Code']],
  ])(
    'reads the type tag, kind, status and platforms in the eyebrow of %s',
    async (_name, project, expected) => {
      const card = await render(project);
      const eyebrow = card.querySelector('app-project-eyebrow p.eyebrow')!;
      const items = Array.from(eyebrow.children)
        .filter((item) => item.getAttribute('aria-hidden') !== 'true')
        .map((item) => text(item));

      expect(items).toEqual(expected);
      expect(text(eyebrow.firstElementChild)).toBe('Project');
      expect(eyebrow.firstElementChild?.classList.contains('type')).toBe(true);
    },
  );

  it.each([
    [
      'anvil',
      anvil,
      [
        ['Since', '2026-11'],
        ['Code', 'Open source'],
      ],
    ],
    [
      'Dianto',
      dianto,
      [
        ['Since', '2025-10'],
        ['Code', 'Private'],
      ],
    ],
  ])('shows the facts strip of %s', async (_name, project, expected) => {
    const card = await render(project);
    const groups = card.querySelectorAll('app-project-facts dl.facts > div');
    const pairs = Array.from(groups, (group) => [
      text(group.querySelector('dt')),
      text(group.querySelector('dd')),
    ]);

    expect(pairs).toEqual(expected);
  });

  it('places the facts after the summary and before the technologies', async () => {
    const card = await render(anvil);
    const facts = card.querySelector('app-project-facts')!;

    expect(card.querySelector('.summary')!.compareDocumentPosition(facts)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(facts.compareDocumentPosition(card.querySelector('.technologies')!)).toBe(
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
