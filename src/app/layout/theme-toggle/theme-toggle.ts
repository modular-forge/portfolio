import { Component, DOCUMENT, afterNextRender, computed, inject, signal } from '@angular/core';

type Theme = 'light' | 'dark';

/** `localStorage` key, also read by `public/theme-init.js` before the first paint. */
const STORAGE_KEY = 'theme';

/**
 * Switches between the light and the dark theme by setting `data-theme` on the root element, and
 * remembers the choice in the visitor's browser. Dark is the theme of every visit until the visitor
 * picks light here: the system colour scheme is never followed. The stored choice is only known in
 * the browser, so prerendered HTML shows the dark state until the first render there; `html.js`
 * (set by theme-init.js) keeps it hidden without JavaScript.
 */
@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.scss',
})
export class ThemeToggle {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly theme = signal<Theme>('dark');

  protected readonly isDark = computed(() => this.theme() === 'dark');
  protected readonly label = computed(() =>
    this.isDark()
      ? $localize`:theme toggle|Accessible name of the theme button in the dark theme:Switch to light theme`
      : $localize`:theme toggle|Accessible name of the theme button in the light theme:Switch to dark theme`,
  );

  constructor() {
    afterNextRender(() => {
      if (this.root.getAttribute('data-theme') === 'light') this.theme.set('light');
    });
  }

  protected toggle(): void {
    const next: Theme = this.isDark() ? 'light' : 'dark';
    this.theme.set(next);
    this.root.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage blocked: the theme still applies to this page.
    }
  }
}
