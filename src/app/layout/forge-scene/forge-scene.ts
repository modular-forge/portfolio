import { Component } from '@angular/core';
import { injectPageHidden } from '../page-hidden';
import { sparkStyle } from '../sparks';

/** Embers rising from the forge, offset so their timing differs from the margin sparks. */
const EMBERS: readonly string[] = Array.from({ length: 14 }, (_, k) =>
  sparkStyle(k + 32, 4 + ((k * 29) % 92), 20 + ((k * 13) % 60)),
);

/**
 * The forge workshop at the foot of every page: tool cabinet, coal pile, forge, anvil, workbench
 * with the things made here (a chip, a video, an app, a web page, a design and a 3D print) and the
 * quench tub, with embers rising from the fire. Inline SVG in the theme's colours; pieces leave as
 * the footer narrows (container queries) until the forge and anvil remain. Decorative: hidden from
 * assistive technology, nothing focusable, and its glow, flames, steam and embers move only under
 * the same rules as the margin sparks.
 */
@Component({
  selector: 'app-forge-scene',
  templateUrl: './forge-scene.html',
  styleUrl: './forge-scene.scss',
  host: {
    'aria-hidden': 'true',
    '[class.resting]': 'resting()',
  },
})
export class ForgeScene {
  protected readonly embers = EMBERS;
  protected readonly resting = injectPageHidden();
}
