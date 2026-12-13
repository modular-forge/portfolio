/// <reference types="node" />
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Article, ArticleSection } from './article';
import { Entry, isProject } from './entry';
import { GALLERY_WIDTHS, resized } from './gallery';
import { GalleryImage, Localized, Project } from './project';
import { ENTRIES } from './projects.data';

/** Most screenshots a project's gallery may have. */
const MAX_SCREENSHOTS = 9;

/** Projects whose source code is private: they must never link to it. */
const PRIVATE_REPOSITORIES = ['dianto', 'cash-flow'];

const PROJECTS = ENTRIES.filter(isProject);
const ARTICLES = ENTRIES.filter((entry): entry is Article => entry.type === 'article');

function coverTexts({ cover }: Entry): Localized[] {
  return 'alt' in cover ? [cover.alt] : [];
}

function projectTexts(project: Project): Localized[] {
  const gallery = galleryImages(project).map(({ alt }) => alt);
  return [project.summary, ...project.description, ...coverTexts(project), ...gallery];
}

function galleryImages({ gallery }: Project): GalleryImage[] {
  if (!gallery) return [];
  return [...(gallery.video ? [gallery.video.thumbnail] : []), ...gallery.screenshots];
}

/** Every translated text of an article's body, in reading order. */
function bodyTexts(sections: readonly ArticleSection[]): Localized[] {
  return sections.flatMap(({ heading, blocks }) => [
    heading,
    ...blocks.flatMap((block): Localized[] => {
      switch (block.type) {
        case 'paragraph':
          return [block.text];
        case 'list':
          return [...block.items];
        case 'figure':
          return [block.image.alt, block.caption];
        case 'code':
          return block.label ? [block.label] : [];
      }
    }),
  ]);
}

function figureImages(sections: readonly ArticleSection[]): GalleryImage[] {
  return sections.flatMap(({ blocks }) =>
    blocks.flatMap((block) => (block.type === 'figure' ? [block.image] : [])),
  );
}

function expectInBothLanguages(texts: readonly Localized[], where: string): void {
  for (const text of texts) {
    expect(text.en.trim(), where).not.toBe('');
    expect(text.es.trim(), where).not.toBe('');
  }
}

function expectInEveryWidth({ image }: GalleryImage): void {
  expect(image).toMatch(/\.webp$/);
  for (const file of [image, ...GALLERY_WIDTHS.map((width) => resized(image, width))]) {
    expect(existsSync(resolve(process.cwd(), 'public', file)), file).toBe(true);
  }
}

describe('ENTRIES', () => {
  it('lists anvil, ci-web, claude-harness, the article and Dianto, last until it is published', () => {
    expect(ENTRIES.map(({ type, slug }) => `${type}:${slug}`)).toEqual([
      'project:anvil',
      'project:ci-web',
      'project:claude-harness',
      'article:forging-the-portfolio',
      'project:dianto',
    ]);
  });

  it('gives every entry, project or article, a unique lowercase slug', () => {
    const slugs = ENTRIES.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('dates every entry as YYYY-MM', () => {
    for (const { date } of ENTRIES) expect(date).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it('lists at least one technology per entry, without repeats', () => {
    for (const { technologies } of ENTRIES) {
      expect(technologies.length).toBeGreaterThan(0);
      expect(new Set(technologies).size).toBe(technologies.length);
    }
  });

  it('keeps every cover image in public/', () => {
    for (const { cover } of ENTRIES) {
      if ('image' in cover) {
        expect(existsSync(resolve(process.cwd(), 'public', cover.image)), cover.image).toBe(true);
      }
    }
  });

  describe('projects', () => {
    it('writes every visible text in English and Spanish', () => {
      for (const project of PROJECTS) {
        expect(project.name.trim()).not.toBe('');
        expect(project.description.length).toBeGreaterThan(0);
        expectInBothLanguages(projectTexts(project), project.slug);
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

    it('names at least one platform per project, without repeats', () => {
      for (const { slug, platforms } of PROJECTS) {
        expect(platforms.length, slug).toBeGreaterThan(0);
        expect(new Set(platforms).size, slug).toBe(platforms.length);
      }
    });

    it('names Android for a Google Play link and iOS for an App Store link', () => {
      for (const { slug, links, platforms } of PROJECTS) {
        if (links.android) expect(platforms, slug).toContain('android');
        if (links.ios) expect(platforms, slug).toContain('ios');
      }
    });

    it('gives a project a licence if and only if it has a code link', () => {
      for (const { slug, links, licence } of PROJECTS) {
        expect(licence !== undefined, slug).toBe(links.code !== undefined);
      }
    });

    it('says anvil is open source, ci-web and claude-harness source available, Dianto neither', () => {
      const licenceOf = (id: string) => PROJECTS.find(({ slug }) => slug === id)?.licence;

      expect(licenceOf('anvil')).toBe('open-source');
      expect(licenceOf('ci-web')).toBe('source-available');
      expect(licenceOf('claude-harness')).toBe('source-available');
      expect(licenceOf('dianto')).toBeUndefined();
    });

    it('names the platforms of anvil, ci-web, claude-harness and Dianto, in display order', () => {
      const platformsOf = (id: string) => PROJECTS.find(({ slug }) => slug === id)?.platforms;

      expect(platformsOf('anvil')).toEqual(['cli', 'claude-code']);
      expect(platformsOf('ci-web')).toEqual(['github-actions']);
      expect(platformsOf('claude-harness')).toEqual(['claude-code']);
      expect(platformsOf('dianto')).toEqual(['android', 'ios']);
    });

    it('gives a gallery at most nine screenshots', () => {
      for (const { slug, gallery } of PROJECTS) {
        if (gallery) expect(gallery.screenshots.length, slug).toBeLessThanOrEqual(MAX_SCREENSHOTS);
      }
    });

    it('keeps every gallery image in public/ in its full and smaller widths', () => {
      for (const project of PROJECTS) galleryImages(project).forEach(expectInEveryWidth);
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

  describe('articles', () => {
    it('has at least one article, so the checks below run on real data', () => {
      expect(ARTICLES.length).toBeGreaterThan(0);
    });

    it('shows the forge article with a screenshot cover on its card', () => {
      const article = ARTICLES.find(({ slug }) => slug === 'forging-the-portfolio');

      expect(article?.cover).toMatchObject({
        image: 'projects/forging-the-portfolio/cover.webp',
        width: 1280,
        height: 720,
      });
    });

    it('writes the title, summary and cover description in English and Spanish', () => {
      for (const article of ARTICLES) {
        expectInBothLanguages(
          [article.title, article.summary, ...coverTexts(article)],
          article.slug,
        );
      }
    });

    it('gives every body at least one section, and every section a heading and blocks', async () => {
      for (const article of ARTICLES) {
        const sections = await article.body();

        expect(sections.length, article.slug).toBeGreaterThan(0);
        for (const { heading, blocks } of sections) {
          expect(blocks.length, heading.en).toBeGreaterThan(0);
        }
      }
    });

    it('writes every text of the body in English and Spanish', async () => {
      for (const article of ARTICLES) {
        expectInBothLanguages(bodyTexts(await article.body()), article.slug);
      }
    });

    it('gives every list at least one item and every code block some code', async () => {
      for (const article of ARTICLES) {
        for (const { heading, blocks } of await article.body()) {
          for (const block of blocks) {
            if (block.type === 'list') expect(block.items.length, heading.en).toBeGreaterThan(0);
            if (block.type === 'code') expect(block.code.trim(), heading.en).not.toBe('');
          }
        }
      }
    });

    it('keeps every figure in public/ as WebP in its full and smaller widths', async () => {
      for (const article of ARTICLES) {
        figureImages(await article.body()).forEach(expectInEveryWidth);
      }
    });
  });
});
