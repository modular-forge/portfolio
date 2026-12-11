import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectLocalized } from '../localized';
import { Project } from '../project';
import { statusLabel, typeLabel } from '../project-labels';
import { ProjectCover } from '../project-cover/project-cover';
import { StoreBadges } from '../store-badges/store-badges';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';
import { ExternalLink } from '../../layout/external-link/external-link';

/** One project on the home page: cover, type label and status, name, summary, technologies and links. */
@Component({
  selector: 'app-project-card',
  imports: [ExternalLink, RouterLink, ProjectCover, StoreBadges, TechnologyBadge],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  readonly project = input.required<Project>();

  private readonly localized = injectLocalized();

  protected readonly summary = computed(() => this.localized(this.project().summary));
  protected readonly type = typeLabel('project');
  protected readonly status = computed(() => statusLabel(this.project().status));
}
