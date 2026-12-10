import { DOCUMENT, DestroyRef, Signal, afterNextRender, inject, signal } from '@angular/core';

/**
 * Whether the page is hidden (a background tab, a minimised window), for decoration that should
 * rest when nobody sees it. Always `false` while prerendering; read in the browser after the first
 * render. Call it in an injection context, such as a constructor.
 */
export function injectPageHidden(): Signal<boolean> {
  const document = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  const hidden = signal(false);
  afterNextRender(() => {
    const update = (): void => hidden.set(document.visibilityState === 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    destroyRef.onDestroy(() => document.removeEventListener('visibilitychange', update));
  });
  return hidden.asReadonly();
}
