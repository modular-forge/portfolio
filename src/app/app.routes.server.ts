import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { ENTRIES } from './projects/projects.data';

export const serverRoutes: ServerRoute[] = [
  {
    // One page per project and article in each locale build; an unknown slug falls back to
    // index.csr.html, where the page says the project was not found.
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: () => Promise.resolve(ENTRIES.map(({ slug }) => ({ slug }))),
    fallback: PrerenderFallback.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
