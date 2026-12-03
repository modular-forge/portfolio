/// <reference types="node" />
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { GALLERY_WIDTHS, resized } from './gallery';
import { GalleryImage, Localized, Project } from './project';
import { PROJECTS } from './projects.data';

/** Most screenshots a project's gallery may have. */
const MAX_SCREENSHOTS = 9;

/** Projects whose source code is private: they must never link to it. */
const PRIVATE_REPOSITORIES = ['dianto', 'cash-flow'];

function texts(project: Project): Localized[] {
  const cover = 'alt' in project.cover ? [project.cover.alt] : [];
  const gallery = galleryImages(project).map(({ alt }) => alt);
  return [project.summary, ...project.description, ...cover, ...gallery];
}

function galleryImages({ gallery }: Project): GalleryImage[] {
  if (!gallery) return [];
  return [...(gallery.video ? [gallery.video.thumbnail] : []), ...gallery.screenshots];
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

  it('gives a gallery at most nine screenshots', () => {
    for (const { slug, gallery } of PROJECTS) {
      if (gallery) expect(gallery.screenshots.length, slug).toBeLessThanOrEqual(MAX_SCREENSHOTS);
    }
  });

  it('keeps every gallery image in public/ in its full and smaller widths', () => {
    for (const project of PROJECTS) {
      for (const { image } of galleryImages(project)) {
        for (const file of [image, ...GALLERY_WIDTHS.map((width) => resized(image, width))]) {
          expect(existsSync(resolve(process.cwd(), 'public', file)), file).toBe(true);
        }
      }
    }
  });

  it('keeps every cover image in public/', () => {
    for (const { cover } of PROJECTS) {
      if ('image' in cover) {
        expect(existsSync(resolve(process.cwd(), 'public', cover.image)), cover.image).toBe(true);
      }
    }
  });

  it('shows anvil with a screenshot cover on its card', () => {
    const anvil = PROJECTS.find(({ slug }) => slug === 'anvil');

    expect(anvil?.cover).toMatchObject({ image: 'projects/anvil/03-panel-960.webp' });
  });

  it('gives anvil a gallery with its video and nine screenshots', () => {
    const anvil = PROJECTS.find(({ slug }) => slug === 'anvil');

    expect(anvil?.gallery?.video?.url).toBe('https://youtu.be/FhcKbI_Xdoo');
    expect(anvil?.gallery?.screenshots).toHaveLength(MAX_SCREENSHOTS);
  });
});
