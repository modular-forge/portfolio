import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectLocalized } from '../localized';
import { Project } from '../project';
import { kindLabel, statusLabel } from '../project-labels';
import { EntryPager } from '../entry-pager/entry-pager';
import { ProjectCover } from '../project-cover/project-cover';
import { ProjectGallery } from '../project-gallery/project-gallery';
import { StoreBadges } from '../store-badges/store-badges';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';
import { ExternalLink } from '../../layout/external-link/external-link';

/**
 * A project's page (`projects/:slug`, shown by `EntryPage`): back link, status, date and kind, the
 * name as the only `h1`, summary and store badges, the gallery or cover, technologies and links,
 * the description, and the links to the previous and next entry.
 */
@Component({
  selector: 'app-project-detail',
  imports: [
    EntryPager,
    ExternalLink,
    RouterLink,
    ProjectCover,
    ProjectGallery,
    StoreBadges,
    TechnologyBadge,
  ],
  templateUrl: './project-detail.html',
  styleUrl: './project-detail.scss',
})
export class ProjectDetail {
  readonly project = input.required<Project>();

  private readonly localized = injectLocalized();

  protected readonly summary = computed(() => this.localized(this.project().summary));

  protected readonly description = computed(() =>
    this.project().description.map((paragraph) => this.localized(paragraph)),
  );

  protected readonly status = computed(() => statusLabel(this.project().status));

  protected readonly kind = computed(() => kindLabel(this.project().kind));

  /** Whether the "Links" list has anything; store links are shown as badges instead. */
  protected readonly hasLinks = computed(() => {
    const { links } = this.project();
    return Boolean(links.web ?? links.code);
  });
}
