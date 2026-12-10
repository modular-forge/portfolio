import {
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

type Theme = 'light' | 'dark';

/** `localStorage` key, also read by `public/theme-init.js` before the first paint. */
const STORAGE_KEY = 'theme';

/**
 * Switches between the light and the dark theme by setting `data-theme` on the root element, and
 * remembers the choice in the visitor's browser. Until the visitor chooses, it mirrors the system
 * colour scheme: light when the system asks for it, dark otherwise (dark is the primary theme). The
 * theme is only known in the browser, so prerendered HTML shows the dark state until the first
 * render there; `html.js` (set by theme-init.js) keeps it hidden without JavaScript.
 */
@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.scss',
})
export class ThemeToggle {
  private readonly document = inject(DOCUMENT);
  private readonly root = this.document.documentElement;
  private readonly window = this.document.defaultView;
  private readonly theme = signal<Theme>('dark');

  protected readonly isDark = computed(() => this.theme() === 'dark');
  protected readonly label = computed(() =>
    this.isDark()
      ? $localize`:theme toggle|Accessible name of the theme button in the dark theme:Switch to light theme`
      : $localize`:theme toggle|Accessible name of the theme button in the light theme:Switch to dark theme`,
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const forced = this.root.getAttribute('data-theme');
      // Every supported browser has matchMedia; test DOMs may not, so treat its absence as dark.
      const system = this.window?.matchMedia?.('(prefers-color-scheme: light)');
      const initial = system ? this.schemeOf(system) : 'dark';
      this.theme.set(forced === 'dark' || forced === 'light' ? forced : initial);
      if (!system) return;

      const follow = (event: MediaQueryListEvent): void => {
        if (!this.root.hasAttribute('data-theme')) this.theme.set(this.schemeOf(event));
      };
      system.addEventListener('change', follow);
      destroyRef.onDestroy(() => system.removeEventListener('change', follow));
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

  private schemeOf(query: { matches: boolean }): Theme {
    return query.matches ? 'light' : 'dark';
  }
}
