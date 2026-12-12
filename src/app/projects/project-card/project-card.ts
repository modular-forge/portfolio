import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectLocalized } from '../localized';
import { Project } from '../project';
import { typeLabel } from '../project-labels';
import { ProjectCover } from '../project-cover/project-cover';
import { ProjectEyebrow } from '../project-eyebrow/project-eyebrow';
import { ProjectFacts } from '../project-facts/project-facts';
import { StoreBadges } from '../store-badges/store-badges';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';
import { ExternalLink } from '../../layout/external-link/external-link';

/** One project on the home page: cover, eyebrow, name, summary, facts, technologies and links. */
@Component({
  selector: 'app-project-card',
  imports: [
    ExternalLink,
    RouterLink,
    ProjectCover,
    ProjectEyebrow,
    ProjectFacts,
    StoreBadges,
    TechnologyBadge,
  ],
  templateUrl: './project-card.html',
  styleUrl: './project-card.scss',
})
export class ProjectCard {
  readonly project = input.required<Project>();

  private readonly localized = injectLocalized();

  protected readonly summary = computed(() => this.localized(this.project().summary));
  protected readonly type = typeLabel('project');
}
