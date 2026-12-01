import { LOCALE_ID, inject } from '@angular/core';
import { Locale, toLocale } from '../i18n/locales';
import { Localized } from './project';

/** The build's language. Call it in an injection context. */
export function injectLocale(): Locale {
  return toLocale(inject(LOCALE_ID));
}

/**
 * Returns a function that picks a data text in the build's language. Call it in an injection
 * context (a field initializer of a component or service).
 */
export function injectLocalized(): (text: Localized) => string {
  const locale = injectLocale();
  return (text) => text[locale];
}
