import { DOCUMENT, ViewportScroller } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { LanguageSwitcher } from '../../i18n/language-switcher/language-switcher';
import { SectionNav } from '../section-nav/section-nav';

/** Space between the header and a section reached from a link: `--space-3` (styles.scss). */
const SPACE_BELOW_REM = 0.75;

/** Marks a part of a page that is dark in both themes, such as the home intro's stage. */
const DARK_BACKDROP = '[data-dark-backdrop]';

/**
 * Header of every page: the brand, linking home, the section navigation (which also holds the
 * theme toggle, so on phones it lives in the menu) and the language switcher. With scripts it
 * stays at the top of the screen (site-header.scss) and, once the page has scrolled, turns into a
 * rounded bar (`.scrolled`), dark while a dark backdrop is under it (`.on-dark`), so in the light
 * theme too it sits on the intro's stage like the dark theme's bar. Section links land below it:
 * the router's anchor scrolling is offset by the header's height, as `scroll-padding-block-start`
 * does for the browser's own jumps.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, SectionNav, LanguageSwitcher],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
  host: {
    '[class.scrolled]': 'scrolled()',
    '[class.on-dark]': 'onDark()',
  },
})
export class SiteHeader {
  protected readonly scrolled = signal(false);
  protected readonly onDark = signal(false);

  constructor() {
    const document = inject(DOCUMENT);
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const scroller = inject(ViewportScroller);
    const destroyRef = inject(DestroyRef);
    const router = inject(Router);

    // Browser only: a prerendered page is always at the top, so the header starts flat.
    afterNextRender(() => {
      const view = document.defaultView;
      if (!view) return;
      // A passive listener: the signals change only when the page leaves or reaches the top, or a
      // dark backdrop comes under the bar or leaves it (at the bar's middle line).
      const update = (): void => {
        const scrolled = view.scrollY > 0;
        this.scrolled.set(scrolled);
        this.onDark.set(scrolled && isOverDarkBackdrop(document, host));
      };
      update();
      view.addEventListener('scroll', update, { passive: true });
      // The backdrop also moves without a scroll: a resize changes its height, and a navigation that
      // keeps the scroll position swaps the page under the bar (checked once the new page is drawn).
      view.addEventListener('resize', update, { passive: true });
      destroyRef.onDestroy(() => {
        view.removeEventListener('scroll', update);
        view.removeEventListener('resize', update);
      });
      router.events
        .pipe(
          filter((event) => event instanceof NavigationEnd),
          takeUntilDestroyed(destroyRef),
        )
        .subscribe(() => view.requestAnimationFrame(update));

      // Read at each jump, so a header that changed height (fonts, resize) is still cleared.
      scroller.setOffset(() => {
        const rem = parseFloat(view.getComputedStyle(document.documentElement).fontSize) || 16;
        return [0, host.getBoundingClientRect().height + SPACE_BELOW_REM * rem];
      });
    });
  }
}

function isOverDarkBackdrop(document: Document, host: HTMLElement): boolean {
  const bar = host.getBoundingClientRect();
  const middle = bar.top + bar.height / 2;
  return [...document.querySelectorAll(DARK_BACKDROP)].some((backdrop) => {
    const { top, bottom } = backdrop.getBoundingClientRect();
    return top <= middle && bottom >= middle;
  });
}
