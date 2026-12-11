import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article, ArticleSection } from '../article';
import { ArticleCode } from '../article-code/article-code';
import { EntryPager } from '../entry-pager/entry-pager';
import { resized } from '../gallery';
import { injectLocalized } from '../localized';
import { typeLabel } from '../project-labels';
import { ProjectCover } from '../project-cover/project-cover';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';

/** A block of the body with its texts already in the page's language. */
type BlockView =
  | { readonly type: 'paragraph'; readonly text: string }
  | { readonly type: 'list'; readonly items: readonly string[] }
  | {
      readonly type: 'figure';
      readonly src: string;
      readonly srcset: string;
      readonly alt: string;
      readonly width: number;
      readonly height: number;
      readonly caption: string;
    }
  | {
      readonly type: 'code';
      readonly code: string;
      readonly label: string | undefined;
      readonly labelId: string;
    };

interface SectionView {
  /** Id of the section's heading, which labels the section. */
  readonly id: string;
  readonly heading: string;
  readonly blocks: readonly BlockView[];
}

/**
 * An article's page (`projects/:slug`, shown by `EntryPage`): back link, type label and date, the
 * title as the only `h1`, summary, cover and technologies, then the body, one `section` per article
 * section labelled by its `h2`, and the links to the previous and next entry.
 */
@Component({
  selector: 'app-article-detail',
  imports: [ArticleCode, EntryPager, RouterLink, ProjectCover, TechnologyBadge],
  templateUrl: './article-detail.html',
  styleUrl: './article-detail.scss',
})
export class ArticleDetail {
  readonly article = input.required<Article>();
  /** The body, loaded by the route with the page (`entryBodyResolver`). */
  readonly sections = input.required<readonly ArticleSection[]>();

  private readonly localized = injectLocalized();

  protected readonly type = typeLabel('article');
  protected readonly title = computed(() => this.localized(this.article().title));
  protected readonly summary = computed(() => this.localized(this.article().summary));

  protected readonly body = computed((): readonly SectionView[] =>
    this.sections().map((section, index) => ({
      id: `article-section-${index + 1}`,
      heading: this.localized(section.heading),
      blocks: section.blocks.map((block, blockIndex): BlockView => {
        switch (block.type) {
          case 'paragraph':
            return { type: 'paragraph', text: this.localized(block.text) };
          case 'list':
            return { type: 'list', items: block.items.map((item) => this.localized(item)) };
          case 'figure': {
            const { image, width, height, alt } = block.image;
            return {
              type: 'figure',
              src: image,
              srcset: `${resized(image, 320)} 320w, ${resized(image, 960)} 960w, ${image} ${width}w`,
              alt: this.localized(alt),
              width,
              height,
              caption: this.localized(block.caption),
            };
          }
          case 'code':
            return {
              type: 'code',
              code: block.code,
              label: block.label ? this.localized(block.label) : undefined,
              labelId: `article-code-${index + 1}-${blockIndex + 1}`,
            };
        }
      }),
    })),
  );
}
