import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import {
  provideClientHydration,
  withI18nSupport,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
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
    // i18n support: without it Angular skips hydrating any component with i18n text (the shell
    // has one), renders the whole app again on start and the page empties and shifts
    // (scripts/check-hydration.mjs fails the build on that).
    provideClientHydration(withNoIncrementalHydration(), withI18nSupport()),
    provideAppInitializer(() => inject(PageMetadata).start()),
  ],
};
