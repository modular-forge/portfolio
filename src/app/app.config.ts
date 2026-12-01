import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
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
    provideClientHydration(),
    provideAppInitializer(() => inject(PageMetadata).start()),
  ],
};
