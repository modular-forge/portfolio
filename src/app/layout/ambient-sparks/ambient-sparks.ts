import { Component, DOCUMENT, DestroyRef, afterNextRender, inject, signal } from '@angular/core';

/** Sparks in each side margin. */
const PER_BAND = 16;

/**
 * Inline style of spark `i`: position in its band, size (3–6 px), timing (2.8–5.6 s, staggered)
 * and one of the theme's three spark colours. `top` is a percentage of the page height.
 */
function spark(i: number, top: number): string {
  const left = 10 + ((i * 37) % 80);
  const size = 3 + (i % 4);
  const delay = (i * 0.61) % 5;
  const duration = 2.8 + (i % 5) * 0.7;
  return [
    `left: ${left}%`,
    `top: ${top.toFixed(1)}%`,
    `--size: ${size}px`,
    `--delay: ${delay.toFixed(2)}s`,
    `--duration: ${duration.toFixed(1)}s`,
    `--spark-color: var(--color-spark-${(i % 3) + 1})`,
  ].join('; ');
}

/**
 * One margin band. The vertical position is the square root of an even spread, so the sparks
 * gather toward the end of the page, nearer the forge in the footer.
 */
function band(offset: number): readonly string[] {
  return Array.from({ length: PER_BAND }, (_, k) => {
    const spread = (((k * 7) % PER_BAND) + 0.5) / PER_BAND;
    return spark(k + offset, Math.sqrt(spread) * 97);
  });
}

/**
 * Ambient sparks in the page's side margins, like sparks from a forge. A fixed list (no randomness)
 * so the prerendered HTML and the browser agree. Purely decorative: hidden from assistive
 * technology and from the pointer. They animate only with JavaScript, without reduced motion and
 * unless the visitor paused them (`data-motion`, MotionToggle), and they rest while the page is
 * hidden.
 */
@Component({
  selector: 'app-ambient-sparks',
  templateUrl: './ambient-sparks.html',
  styleUrl: './ambient-sparks.scss',
  host: {
    'aria-hidden': 'true',
    '[class.resting]': 'resting()',
  },
})
export class AmbientSparks {
  protected readonly start = band(0);
  protected readonly end = band(PER_BAND);
  protected readonly resting = signal(false);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const update = (): void => this.resting.set(document.visibilityState === 'hidden');
      update();
      document.addEventListener('visibilitychange', update);
      destroyRef.onDestroy(() => document.removeEventListener('visibilitychange', update));
    });
  }
}
