import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { PROJECTS } from './projects/projects.data';

export const serverRoutes: ServerRoute[] = [
  {
    // One page per project in each locale build; an unknown slug falls back to index.csr.html,
    // where the detail page says the project was not found.
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: () => Promise.resolve(PROJECTS.map(({ slug }) => ({ slug }))),
    fallback: PrerenderFallback.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
