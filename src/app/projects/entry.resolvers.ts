import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { OWNER_NAME } from '../i18n/locales';
import { ArticleSection } from './article';
import { Entry } from './entry';
import { injectLocalized } from './localized';
import { ENTRIES } from './projects.data';

function entryOf(route: ActivatedRouteSnapshot): Entry | null {
  const slug = route.paramMap.get('slug');
  return ENTRIES.find((entry) => entry.slug === slug) ?? null;
}

/** The project or article of the `:slug` parameter, or `null` when no entry has that slug. */
export const entryResolver: ResolveFn<Entry | null> = (route) => entryOf(route);

/**
 * An article's body, loaded from its own chunk before the page renders, so the prerendered HTML
 * holds the whole text; `null` for a project or an unknown slug.
 */
export const entryBodyResolver: ResolveFn<readonly ArticleSection[] | null> = async (route) => {
  const entry = entryOf(route);
  return entry?.type === 'article' ? entry.body() : null;
};

/** Page title of a detail page, read by `PageMetadata` from the route data. */
export const entryTitleResolver: ResolveFn<string> = (route) => {
  const entry = entryOf(route);
  if (!entry) {
    return $localize`:project not found title|Browser tab title of a project page whose address matches no project:Project not found · ${OWNER_NAME}:owner:`;
  }
  const name = entry.type === 'project' ? entry.name : injectLocalized()(entry.title);
  return `${name} · ${OWNER_NAME}`;
};

/** Meta description of a detail page: the entry's summary; none (site-wide text) if not found. */
export const entryDescriptionResolver: ResolveFn<string | undefined> = (route) => {
  const entry = entryOf(route);
  return entry ? injectLocalized()(entry.summary) : undefined;
};
