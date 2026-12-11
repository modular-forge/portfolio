import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article } from '../article';
import { Entry } from '../entry';
import { injectLocalized } from '../localized';
import { ENTRIES } from '../projects.data';

/**
 * Links to the previous and the next entry of the list, at the end of a project's or an article's
 * page. Each link says whether it leads to a project or an article, and names it.
 */
@Component({
  selector: 'app-entry-pager',
  imports: [RouterLink],
  templateUrl: './entry-pager.html',
  styleUrl: './entry-pager.scss',
})
export class EntryPager {
  /** Slug of the entry whose page shows the pager. */
  readonly slug = input.required<string>();
  /** The list to page through, in display order: the site's list unless a test gives another. */
  readonly entries = input<readonly Entry[]>(ENTRIES);

  private readonly localized = injectLocalized();

  private readonly index = computed(() =>
    this.entries().findIndex(({ slug }) => slug === this.slug()),
  );

  protected readonly previous = computed(() => {
    const index = this.index();
    return index > 0 ? (this.entries()[index - 1] ?? null) : null;
  });

  protected readonly next = computed(() => {
    const index = this.index();
    return index >= 0 ? (this.entries()[index + 1] ?? null) : null;
  });

  protected title(article: Article): string {
    return this.localized(article.title);
  }
}
