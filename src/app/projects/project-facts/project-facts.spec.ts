import { TestBed } from '@angular/core/testing';
import { Project } from '../project';
import { isProject } from '../entry';
import { ENTRIES } from '../projects.data';
import { ProjectFacts } from './project-facts';

const PROJECTS = ENTRIES.filter(isProject);

const anvil = PROJECTS.find(({ slug }) => slug === 'anvil')!;
const claudeHarness = PROJECTS.find(({ slug }) => slug === 'claude-harness')!;
const dianto = PROJECTS.find(({ slug }) => slug === 'dianto')!;

async function render(project: Project): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(ProjectFacts);
  fixture.componentRef.setInput('project', project);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

function pairs(facts: HTMLElement): string[][] {
  return Array.from(facts.querySelectorAll('dl.facts > div'), (group) => [
    text(group.querySelector('dt')),
    text(group.querySelector('dd')),
  ]);
}

describe('ProjectFacts', () => {
  it('shows when an open source project started and that its code is open source', async () => {
    const facts = await render(anvil);

    expect(anvil.date).toBe('2026-11');
    expect(pairs(facts)).toEqual([
      ['Since', anvil.date],
      ['Code', 'Open source'],
    ]);
  });

  it('shows that the code of a source available project is source available', async () => {
    const facts = await render(claudeHarness);

    expect(claudeHarness.date).toBe('2026-10');
    expect(pairs(facts)).toEqual([
      ['Since', claudeHarness.date],
      ['Code', 'Source available'],
    ]);
  });

  it('shows that the code of a project without a code link is private', async () => {
    const facts = await render(dianto);

    expect(dianto.date).toBe('2025-10');
    expect(pairs(facts)).toEqual([
      ['Since', dianto.date],
      ['Code', 'Private'],
    ]);
  });

  it('is a description list of two groups with one term and one description each', async () => {
    const facts = await render(anvil);
    const list = facts.querySelector('dl.facts')!;

    expect(list).not.toBeNull();
    expect(list.children).toHaveLength(2);
    for (const group of Array.from(list.children)) {
      expect(group.tagName).toBe('DIV');
      expect(group.children).toHaveLength(2);
      expect(group.querySelectorAll('dt')).toHaveLength(1);
      expect(group.querySelectorAll('dd')).toHaveLength(1);
    }
  });
});
