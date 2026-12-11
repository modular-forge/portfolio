import { Entry } from './entry';
import { ProjectKind, ProjectStatus } from './project';

const TYPE_LABELS: Record<Entry['type'], string> = {
  project: $localize`:entry type|Label on a card or page that tells it is about a project, not an article:Project`,
  article: $localize`:entry type|Label on a card or page that tells it is an article, not a project:Article`,
};

const STATUS_LABELS: Record<ProjectStatus, string> = {
  published: $localize`:project status|Label of a project that is released:Published`,
  'in-development': $localize`:project status|Label of a project that is still being built:In development`,
  archived: $localize`:project status|Label of a project that is no longer maintained:Archived`,
};

const KIND_LABELS: Record<ProjectKind, string> = {
  'mobile-app': $localize`:project kind|Kind of project shown on its detail page:Mobile app`,
  'web-app': $localize`:project kind|Kind of project shown on its detail page:Web app`,
  'developer-tool': $localize`:project kind|Kind of project shown on its detail page:Developer tool`,
};

/** The label of an entry's type, "Project" or "Article", in the build's language. */
export function typeLabel(type: Entry['type']): string {
  return TYPE_LABELS[type];
}

/** A project status's label in the build's language. */
export function statusLabel(status: ProjectStatus): string {
  return STATUS_LABELS[status];
}

/** A project kind's label in the build's language. */
export function kindLabel(kind: ProjectKind): string {
  return KIND_LABELS[kind];
}
