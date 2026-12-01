import { Localized, Project } from './project';
import { PROJECTS } from './projects.data';

/** Projects whose source code is private: they must never link to it. */
const PRIVATE_REPOSITORIES = ['dianto', 'cash-flow'];

function texts(project: Project): Localized[] {
  const cover = 'alt' in project.cover ? [project.cover.alt] : [];
  return [project.summary, ...project.description, ...cover];
}

describe('PROJECTS', () => {
  it('lists anvil, ci-web and Dianto in that order', () => {
    expect(PROJECTS.map(({ slug }) => slug)).toEqual(['anvil', 'ci-web', 'dianto']);
  });

  it('gives every project a unique lowercase slug', () => {
    const slugs = PROJECTS.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('dates every project as YYYY-MM', () => {
    for (const { date } of PROJECTS) expect(date).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it('writes every visible text in English and Spanish', () => {
    for (const project of PROJECTS) {
      expect(project.name.trim()).not.toBe('');
      expect(project.description.length).toBeGreaterThan(0);
      for (const text of texts(project)) {
        expect(text.en.trim()).not.toBe('');
        expect(text.es.trim()).not.toBe('');
      }
    }
  });

  it('lists at least one technology per project, without repeats', () => {
    for (const { technologies } of PROJECTS) {
      expect(technologies.length).toBeGreaterThan(0);
      expect(new Set(technologies).size).toBe(technologies.length);
    }
  });

  it('gives every published project at least one link', () => {
    for (const { status, links } of PROJECTS.filter((p) => p.status === 'published')) {
      expect(Object.keys(links).length, status).toBeGreaterThan(0);
    }
  });

  it('never links to private source code', () => {
    for (const project of PROJECTS.filter(({ slug }) => PRIVATE_REPOSITORIES.includes(slug))) {
      expect(project.links.code).toBeUndefined();
    }
  });
});
