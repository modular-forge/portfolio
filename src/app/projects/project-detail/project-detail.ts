import { Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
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
 * Detail page of one project (`projects/:slug`). The project comes from `projectResolver` through
 * component input binding; `null` means the slug matches no project and the page says so.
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
  readonly project = input<Project | null>(null);

  private readonly localized = injectLocalized();

  protected readonly summary = computed(() => {
    const project = this.project();
    return project ? this.localized(project.summary) : '';
  });

  protected readonly description = computed(
    () => this.project()?.description.map((paragraph) => this.localized(paragraph)) ?? [],
  );

  protected readonly status = computed(() => {
    const project = this.project();
    return project ? statusLabel(project.status) : '';
  });

  protected readonly kind = computed(() => {
    const project = this.project();
    return project ? kindLabel(project.kind) : '';
  });

  /** Whether the "Links" list has anything; store links are shown as badges instead. */
  protected readonly hasLinks = computed(() => {
    const links = this.project()?.links;
    return Boolean(links?.web ?? links?.code);
  });

  constructor() {
    // A "not found" page must not be indexed. The tag goes away as soon as the page shows a
    // project or the visitor leaves it.
    const meta = inject(Meta);
    effect((onCleanup) => {
      if (this.project()) return;
      meta.updateTag({ name: 'robots', content: 'noindex' });
      onCleanup(() => meta.removeTag('name="robots"'));
    });
  }
}
