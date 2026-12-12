import { TestBed } from '@angular/core/testing';
import { isProject } from '../entry';
import { Project } from '../project';
import { ENTRIES } from '../projects.data';
import { ProjectEyebrow } from './project-eyebrow';

const PROJECTS = ENTRIES.filter(isProject);

const dianto = PROJECTS.find(({ slug }) => slug === 'dianto')!;
const ciWeb = PROJECTS.find(({ slug }) => slug === 'ci-web')!;

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

async function renderEyebrow(project: Project, type?: string): Promise<HTMLParagraphElement> {
  const fixture = TestBed.createComponent(ProjectEyebrow);
  fixture.componentRef.setInput('project', project);
  if (type !== undefined) {
    fixture.componentRef.setInput('type', type);
  }
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).querySelector<HTMLParagraphElement>('p.eyebrow')!;
}

function isSeparator(node: Element): boolean {
  return node.classList.contains('separator');
}

function items(eyebrow: Element): Element[] {
  return Array.from(eyebrow.children).filter((child) => !isSeparator(child));
}

function separators(eyebrow: Element): Element[] {
  return Array.from(eyebrow.children).filter(isSeparator);
}

/** Text a screen reader reads: everything except aria-hidden elements. */
function spokenText(eyebrow: Element): string {
  return Array.from(eyebrow.childNodes)
    .filter((node) => node.nodeType !== Node.COMMENT_NODE)
    .filter((node) => !(node instanceof Element && isSeparator(node)))
    .map((node) => node.textContent)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('ProjectEyebrow', () => {
  it('renders a single paragraph with the eyebrow class', async () => {
    const eyebrow = await renderEyebrow(dianto);

    expect(eyebrow.tagName).toBe('P');
    expect(eyebrow.classList.contains('eyebrow')).toBe(true);
  });

  it('reads kind, status and each platform of Dianto in order', async () => {
    const eyebrow = await renderEyebrow(dianto);

    expect(items(eyebrow).map((item) => text(item))).toEqual([
      'Mobile app',
      'In development',
      'Android',
      'iOS',
    ]);
  });

  it('marks the status of a project in development without the published class', async () => {
    const eyebrow = await renderEyebrow(dianto);
    const status = eyebrow.querySelector('.status')!;

    expect(text(status)).toBe('In development');
    expect(status.classList.contains('published')).toBe(false);
  });

  it('reads kind, status and platform of ci-web', async () => {
    const eyebrow = await renderEyebrow(ciWeb);

    expect(items(eyebrow).map((item) => text(item))).toEqual([
      'Developer tool',
      'Published',
      'GitHub Actions',
    ]);
  });

  it('adds the published class to the status of a published project', async () => {
    const eyebrow = await renderEyebrow(ciWeb);
    const status = eyebrow.querySelector('.status')!;

    expect(text(status)).toBe('Published');
    expect(status.classList.contains('published')).toBe(true);
  });

  it('puts the type first, followed by a separator', async () => {
    const eyebrow = await renderEyebrow(dianto, 'Project');
    const children = Array.from(eyebrow.children);

    expect(children[0].classList.contains('type')).toBe(true);
    expect(text(children[0])).toBe('Project');
    expect(isSeparator(children[1])).toBe(true);
    expect(items(eyebrow).map((item) => text(item))).toEqual([
      'Project',
      'Mobile app',
      'In development',
      'Android',
      'iOS',
    ]);
  });

  it('shows no type and no leading separator without the type input', async () => {
    const eyebrow = await renderEyebrow(dianto);

    expect(eyebrow.querySelector('.type')).toBeNull();
    expect(text(eyebrow.firstElementChild)).toBe('Mobile app');
  });

  it('puts exactly one separator between each pair of items', async () => {
    const eyebrow = await renderEyebrow(dianto, 'Project');

    expect(separators(eyebrow)).toHaveLength(items(eyebrow).length - 1);
    separators(eyebrow).forEach((separator) => {
      expect(text(separator)).toBe('·');
      expect(separator.getAttribute('class')).toBe('separator');
      expect(separator.getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('has no separator at either end', async () => {
    for (const eyebrow of [await renderEyebrow(ciWeb), await renderEyebrow(dianto)]) {
      expect(isSeparator(eyebrow.firstElementChild!)).toBe(false);
      expect(isSeparator(eyebrow.lastElementChild!)).toBe(false);
    }
  });

  it('alternates items and separators', async () => {
    const eyebrow = await renderEyebrow(dianto);

    Array.from(eyebrow.children).forEach((child, index) => {
      expect(isSeparator(child)).toBe(index % 2 === 1);
    });
  });

  it('lets a screen reader read the words, spaced, without the separators', async () => {
    const eyebrow = await renderEyebrow(dianto);

    expect(spokenText(eyebrow)).toBe('Mobile app In development Android iOS');
  });

  it('reads the type first for a screen reader when the type is set', async () => {
    const eyebrow = await renderEyebrow(dianto, 'Project');

    expect(spokenText(eyebrow)).toBe('Project Mobile app In development Android iOS');
  });
});
