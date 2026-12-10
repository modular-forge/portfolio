import { Component, DOCUMENT, afterNextRender, computed, inject, signal } from '@angular/core';

/** `localStorage` key, also read by `public/theme-init.js` before the first paint. */
const STORAGE_KEY = 'motion';
const PAUSED = 'paused';

/**
 * Pauses and resumes the site's ongoing decorative animations (the sparks and the footer scene) by
 * setting `data-motion="paused"` on the root element, and remembers the pause in the visitor's
 * browser. The state is only known in the browser, so prerendered HTML shows the running state
 * until the first render there. Global styles hide it without JavaScript (`html.js`) and with
 * reduced motion, where the animations never run.
 */
@Component({
  selector: 'app-motion-toggle',
  templateUrl: './motion-toggle.html',
  // Same square icon button as the theme toggle, plus the spark of its own icon.
  styleUrls: ['../theme-toggle/theme-toggle.scss', './motion-toggle.scss'],
})
export class MotionToggle {
  private readonly root = inject(DOCUMENT).documentElement;

  protected readonly paused = signal(false);
  protected readonly label = computed(() =>
    this.paused()
      ? $localize`:motion toggle|Accessible name of the animation button while the animations are paused:Resume animations`
      : $localize`:motion toggle|Accessible name of the animation button while the animations run:Pause animations`,
  );

  constructor() {
    afterNextRender(() => this.paused.set(this.root.getAttribute('data-motion') === PAUSED));
  }

  protected toggle(): void {
    const paused = !this.paused();
    this.paused.set(paused);
    if (paused) this.root.setAttribute('data-motion', PAUSED);
    else this.root.removeAttribute('data-motion');
    try {
      if (paused) localStorage.setItem(STORAGE_KEY, PAUSED);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage blocked: the choice still applies to this page.
    }
  }
}
