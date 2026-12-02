import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { PageMetadata } from './i18n/page-metadata';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Fragment links (/#projects) scroll to their section; other navigations start at the top.
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      // Route data and resolved data (the project of a detail page) arrive as component inputs.
      withComponentInputBinding(),
    ),
    // No incremental hydration: its event-replay contract is an inline script, which the site's
    // Content-Security-Policy (script-src 'self', scripts/csp.mjs) blocks. The site has no
    // @defer (hydrate …) blocks, so the page still hydrates at once.
    provideClientHydration(withNoIncrementalHydration()),
    provideAppInitializer(() => inject(PageMetadata).start()),
  ],
};
