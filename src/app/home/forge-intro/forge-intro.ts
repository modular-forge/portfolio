import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { injectPageHidden } from '../../layout/page-hidden';
import { sparkStyle } from '../../layout/sparks';
import { FORGE_INTRO_FRAMES } from './forge-intro.frames';
import { FramePlayer } from './forge-intro.player';

/** One phrase of the page heading, shown on one hammer blow. */
interface Phrase {
  readonly text: string;
  readonly emphasis: boolean;
}

// Three whole phrases for the translator, in order; together they read as one sentence.
const HEADLINE = [
  $localize`:home headline|First phrase of the home page heading, shown on the first hammer blow:I build mobile and full-stack apps`,
  $localize`:home headline|Second phrase of the home page heading, shown on the second hammer blow:with Angular,`,
  $localize`:home headline|Closing phrase of the home page heading, shown with emphasis on the third hammer blow:from idea to store.`,
];

/** Sparks in each side margin of the stage. */
const SPARKS_PER_BAND = 10;

/**
 * One side band of the stage's sparks, spread evenly over its height (the stage is one screen).
 * Offset past the margin sparks and the footer embers, so their timing differs from both.
 */
function sparkBand(offset: number): readonly string[] {
  return Array.from({ length: SPARKS_PER_BAND }, (_, k) => {
    const i = k + offset;
    const spread = (((k * 7) % SPARKS_PER_BAND) + 0.5) / SPARKS_PER_BAND;
    return sparkStyle(i, 10 + ((i * 37) % 80), spread * 97);
  });
}

/**
 * The home page's opening scene: a blacksmith strikes the anvil three times as the visitor scrolls,
 * and the page heading is forged one phrase per blow (design.md §4 and §5). The prerendered page
 * shows the first frame with the whole heading; the frame player takes over in the browser only
 * with motion allowed, when the section grows and the stage stays pinned while the frames play.
 * The frames are decorative: hidden from assistive technology, with nothing to focus.
 */
@Component({
  selector: 'app-forge-intro',
  templateUrl: './forge-intro.html',
  styleUrl: './forge-intro.scss',
  host: {
    // Present only while the player runs: the tall section and the phrases waiting for their blow.
    '[attr.data-blow]': 'playing() ? blow() : null',
    // The stage's sparks rest while nobody sees the page (the global `.spark` rules).
    '[class.resting]': 'resting()',
    // Each framing's proportions, from the rendered frames: the styles fit the scene's overlay to
    // the frame as drawn.
    '[style.--frame-ratio-wide]': 'framings.wide.width / framings.wide.height',
    '[style.--frame-ratio-tall]': 'framings.tall.width / framings.tall.height',
  },
})
export class ForgeIntro {
  protected readonly framings = FORGE_INTRO_FRAMES.framings;
  protected readonly phrases: readonly Phrase[] = HEADLINE.map((text, i) => ({
    text,
    emphasis: i === HEADLINE.length - 1,
  }));

  protected readonly sparks = { start: sparkBand(46), end: sparkBand(46 + SPARKS_PER_BAND) };
  protected readonly resting = injectPageHidden();

  protected readonly playing = signal(false);
  protected readonly blow = signal(0);
  /** The player has started or will not: the heading stops waiting for it (see the styles). */
  protected readonly ready = signal(false);

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  /** The frame the player wants on screen; drawn once the canvas exists. */
  private readonly frame = signal<HTMLImageElement | undefined>(undefined);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      try {
        this.startPlayer(document, destroyRef);
      } finally {
        // Whatever happened, the heading no longer waits: it shows unless the player is running.
        this.ready.set(true);
      }
    });

    afterRenderEffect(() => {
      const canvas = this.canvas()?.nativeElement;
      const image = this.frame();
      if (!canvas || !image) return;
      // Each framing has its own size; resizing clears the canvas, so only when it changes.
      if (canvas.width !== image.naturalWidth) canvas.width = image.naturalWidth;
      if (canvas.height !== image.naturalHeight) canvas.height = image.naturalHeight;
      canvas.getContext('2d')?.drawImage(image, 0, 0);
    });
  }

  private startPlayer(document: Document, destroyRef: DestroyRef): void {
    const view = document.defaultView;
    // No media queries (an old or headless environment): keep the still intro.
    if (!view?.matchMedia) return;
    const player = new FramePlayer({
      view,
      section: this.section().nativeElement,
      frames: FORGE_INTRO_FRAMES,
      onState: ({ playing, blow }) => {
        this.playing.set(playing);
        this.blow.set(blow);
        // A stopped player's last frame may be of another framing: never redraw it on restart.
        if (!playing) this.frame.set(undefined);
      },
      draw: (image) => this.frame.set(image),
    });
    destroyRef.onDestroy(() => player.stop());
    player.start();
  }
}
