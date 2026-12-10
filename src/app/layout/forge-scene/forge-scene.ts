import { Component } from '@angular/core';
import { injectPageHidden } from '../page-hidden';
import { sparkStyle } from '../sparks';
import { FORGE_SCENE_PIECES } from './forge-scene.pieces';

/** Embers rising from the forge, offset so their timing differs from the margin sparks. */
const EMBERS: readonly string[] = Array.from({ length: 14 }, (_, k) =>
  sparkStyle(k + 32, 4 + ((k * 29) % 92), 20 + ((k * 13) % 60)),
);

const THEMES = ['dark', 'light'] as const;

interface ScenePiece {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  /** One image per theme; the theme tokens show one of them (styles.scss). */
  readonly images: readonly { theme: string; src: string; srcset: string }[];
  /** What moves over the piece, at its anchor: the fire's or the metal's glow, or the tub's steam. */
  readonly effect: 'glow' | 'steam' | null;
  readonly anchor: { readonly x: number; readonly y: number } | null;
}

const PIECES: readonly ScenePiece[] = FORGE_SCENE_PIECES.map(({ name, width, height, anchor }) => {
  const file = (theme: string, w: number): string => `forge-scene/${theme}/${name}-${w}.webp`;
  return {
    name,
    width,
    height,
    images: THEMES.map((theme) => ({
      theme,
      src: file(theme, width),
      srcset: `${file(theme, width)} ${width}w, ${file(theme, width * 2)} ${width * 2}w`,
    })),
    effect: anchor === null ? null : name === 'tub' ? 'steam' : 'glow',
    anchor,
  };
});

/**
 * The forge workshop at the foot of every page: tool cabinet, coal pile, forge, anvil, workbench
 * with the things made here (a chip, a video, an app, a web page, a design and a 3D print) and the
 * quench tub, rendered in the style of the home intro (`forge-scene.pieces.ts`), with embers rising
 * from the fire. Each piece has one image per theme, loaded lazily; pieces leave as the footer
 * narrows (container queries) until the forge and anvil remain. Decorative: hidden from assistive
 * technology, nothing focusable, and its glow, steam and embers move only under the same rules as
 * the margin sparks. The tub's steam is the only drawing (an inline SVG); the rest are images.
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
  protected readonly pieces = PIECES;
  protected readonly embers = EMBERS;
  protected readonly resting = injectPageHidden();
}
