import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { OWNER_NAME } from '../i18n/locales';
import { injectLocalized } from './localized';
import { Project } from './project';
import { isProject } from './entry';
import { ENTRIES } from './projects.data';

function projectOf(route: ActivatedRouteSnapshot): Project | null {
  const slug = route.paramMap.get('slug');
  const entry = ENTRIES.find((candidate) => candidate.slug === slug);
  return entry && isProject(entry) ? entry : null;
}

/** The project of the `:slug` parameter, or `null` when no project has that slug. */
export const projectResolver: ResolveFn<Project | null> = (route) => projectOf(route);

/** Page title of a detail page, read by `PageMetadata` from the route data. */
export const projectTitleResolver: ResolveFn<string> = (route) => {
  const project = projectOf(route);
  return project
    ? `${project.name} · ${OWNER_NAME}`
    : $localize`:project not found title|Browser tab title of a project page whose address matches no project:Project not found · ${OWNER_NAME}:owner:`;
};

/** Meta description of a detail page: the project's summary; none (site-wide text) if not found. */
export const projectDescriptionResolver: ResolveFn<string | undefined> = (route) => {
  const project = projectOf(route);
  return project ? injectLocalized()(project.summary) : undefined;
};
