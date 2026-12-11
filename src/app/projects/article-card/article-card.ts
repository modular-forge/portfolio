import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article } from '../article';
import { injectLocalized } from '../localized';
import { typeLabel } from '../project-labels';
import { ProjectCover } from '../project-cover/project-cover';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';

/**
 * One article in the projects row: cover, type label and date, title, summary, technologies and a
 * link to its page. It mirrors `ProjectCard` and shares its styles, without status, store badges or
 * external links.
 */
@Component({
  selector: 'app-article-card',
  imports: [RouterLink, ProjectCover, TechnologyBadge],
  templateUrl: './article-card.html',
  styleUrl: '../project-card/project-card.scss',
})
export class ArticleCard {
  readonly article = input.required<Article>();

  private readonly localized = injectLocalized();

  protected readonly type = typeLabel('article');
  protected readonly title = computed(() => this.localized(this.article().title));
  protected readonly summary = computed(() => this.localized(this.article().summary));
}
