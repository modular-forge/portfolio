import { Component } from '@angular/core';
import { injectPageHidden } from '../page-hidden';
import { sparkStyle } from '../sparks';

/** Sparks in each side margin. */
const PER_BAND = 16;

/**
 * One margin band. The vertical position is the square root of an even spread, so the sparks
 * gather toward the end of the page, nearer the forge in the footer.
 */
function band(offset: number): readonly string[] {
  return Array.from({ length: PER_BAND }, (_, k) => {
    const i = k + offset;
    const spread = (((k * 7) % PER_BAND) + 0.5) / PER_BAND;
    return sparkStyle(i, 10 + ((i * 37) % 80), Math.sqrt(spread) * 97);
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
  protected readonly resting = injectPageHidden();
}
