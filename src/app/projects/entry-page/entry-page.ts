import { Component, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ArticleSection } from '../article';
import { ArticleDetail } from '../article-detail/article-detail';
import { Entry } from '../entry';
import { ProjectDetail } from '../project-detail/project-detail';

/**
 * The page of `projects/:slug`. The entry and an article's body come from `entryResolver` and
 * `entryBodyResolver` through component input binding; it shows the project view, the article
 * view, or, when the slug matches no entry (`null`), a "not found" view that asks not to be
 * indexed.
 */
@Component({
  selector: 'app-entry-page',
  imports: [ArticleDetail, ProjectDetail, RouterLink],
  templateUrl: './entry-page.html',
  styleUrl: './entry-page.scss',
})
export class EntryPage {
  /** The entry of the slug; `null` when no entry has it. */
  readonly entry = input.required<Entry | null>();
  /** The article's sections; `null` for a project, and an article without them shows none. */
  readonly body = input<readonly ArticleSection[] | null>(null);

  constructor() {
    // A "not found" page must not be indexed. The tag goes away as soon as the page shows an
    // entry or the visitor leaves it.
    const meta = inject(Meta);
    effect((onCleanup) => {
      if (this.entry()) return;
      meta.updateTag({ name: 'robots', content: 'noindex' });
      onCleanup(() => meta.removeTag('name="robots"'));
    });
  }
}
