import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionToggle } from '../motion-toggle/motion-toggle';
import { ThemeToggle } from '../theme-toggle/theme-toggle';
import { SECTION_LINKS } from './section-links';

/**
 * The header's section navigation: links to the home page's sections and, at the end of the list,
 * the theme and motion toggles. On narrow screens a menu button shows and hides the list (global
 * styles in `styles.scss`, because they depend on `html.js`); without JavaScript the list stays
 * visible.
 */
@Component({
  selector: 'app-section-nav',
  imports: [RouterLink, ThemeToggle, MotionToggle],
  templateUrl: './section-nav.html',
  styleUrl: './section-nav.scss',
  host: {
    // Escape from any control inside (a link, a toggle, the menu button) closes the menu, and
    // so does moving focus or clicking outside it, so the panel never stays open over the page.
    '(keydown.escape)': 'close(true)',
    '(focusout)': 'closeIfOutside($event.relatedTarget)',
    '(document:click)': 'closeIfOutside($event.target)',
  },
})
export class SectionNav {
  protected readonly links = SECTION_LINKS;
  protected readonly open = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  /** Closes the menu; with `returnFocus`, focus goes back to the menu button. */
  protected close(returnFocus = false): void {
    if (!this.open()) return;
    this.open.set(false);
    if (returnFocus) this.button().nativeElement.focus();
  }

  /** Closes the menu when focus or a click lands outside the navigation. */
  protected closeIfOutside(target: EventTarget | null): void {
    if (!(target instanceof Node) || !this.host.nativeElement.contains(target)) this.close();
  }
}
