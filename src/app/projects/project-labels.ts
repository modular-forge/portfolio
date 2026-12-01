import { ProjectKind, ProjectStatus } from './project';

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

/** A project status's label in the build's language. */
export function statusLabel(status: ProjectStatus): string {
  return STATUS_LABELS[status];
}

/** A project kind's label in the build's language. */
export function kindLabel(kind: ProjectKind): string {
  return KIND_LABELS[kind];
}
