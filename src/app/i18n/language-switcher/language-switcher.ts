import { Location } from '@angular/common';
import { Component, LOCALE_ID, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { Locale, localeName, localeUrl, toLocale } from '../locales';

/** Order of the cells, as in the design: `ES | EN`. */
const DISPLAY_ORDER: readonly Locale[] = ['es', 'en'];

/** One cell of the switcher: the current language, or a link to the page in another one. */
interface Cell {
  readonly locale: Locale;
  readonly code: string;
  readonly name: string;
  /** Link to the current page in this locale; `null` for the current locale. */
  readonly href: string | null;
}

/**
 * Two-cell language control. The current language is shown, not linked; the other cell links to
 * the current page in that language. Plain `href`s, not `routerLink`: each language is a separate
 * build, so the browser must load it. Nothing is stored about the choice.
 */
@Component({
  selector: 'app-language-switcher',
  templateUrl: './language-switcher.html',
  styleUrl: './language-switcher.scss',
})
export class LanguageSwitcher {
  // Starts from the browser location, not router.url: in the browser the first navigation ends
  // after hydration, and router.url is still "/" until then, which would link a deep page to the
  // other language's home for a moment.
  private readonly url = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: inject(Location).path() },
  );

  private readonly current = toLocale(inject(LOCALE_ID));

  protected readonly cells = computed<Cell[]>(() =>
    DISPLAY_ORDER.map((locale) => ({
      locale,
      code: locale.toUpperCase(),
      name: localeName(locale),
      href: locale === this.current ? null : localeUrl(locale, this.url()),
    })),
  );
}
