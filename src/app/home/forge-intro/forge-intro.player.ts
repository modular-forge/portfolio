/** The framings rendered for the intro: landscape and portrait (design.md §3). */
export type Framing = 'wide' | 'tall';

/** What the player needs to know about the rendered sequences (`FORGE_INTRO_FRAMES`). */
interface Frames {
  readonly count: number;
  readonly impacts: readonly number[];
  readonly framings: Readonly<Record<Framing, { readonly width: number; readonly height: number }>>;
}

/** Whether the scene plays, and how many blows have landed at the current frame (0 to 3). */
export interface PlayerState {
  readonly playing: boolean;
  readonly blow: number;
}

export interface PlayerOptions {
  readonly view: Window & typeof globalThis;
  /** The tall section the stage is pinned in; its scroll position picks the frame. */
  readonly section: HTMLElement;
  readonly frames: Frames;
  /** Called whenever the scene starts or stops playing or the blow count changes. */
  readonly onState: (state: PlayerState) => void;
  /** Called with the loaded image to show, only when it changes. */
  readonly draw: (image: HTMLImageElement) => void;
}

/** Frames requested at the same time. */
const PARALLEL_LOADS = 6;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * How far the visitor has scrolled through the section, from 0 (its top at the top of the screen)
 * to 1 (its end at the bottom of the screen), from the section's bounding box.
 */
export function scrollProgress(top: number, height: number, viewportHeight: number): number {
  const distance = height - viewportHeight;
  return distance > 0 ? clamp(-top / distance, 0, 1) : 0;
}

/**
 * Share of the scroll progress that plays the run-up, the hammer's first rise up to the first
 * impact. The rendered run-up is a long stretch of the sequence; played in proportion, it held the
 * first blow back for most of a screen of scrolling (design.md §4).
 */
export const RUN_UP_SHARE = 0.08;

/**
 * The frame shown at a scroll progress, from the first to the last of `count`: frames 0 to
 * `firstImpact` over the first `RUN_UP_SHARE` of the progress, then the rest linearly.
 */
export function frameAt(progress: number, count: number, firstImpact: number): number {
  const p = clamp(progress, 0, 1);
  if (p <= RUN_UP_SHARE) return Math.round((p / RUN_UP_SHARE) * firstImpact);
  const rest = (p - RUN_UP_SHARE) / (1 - RUN_UP_SHARE);
  return Math.round(firstImpact + rest * (count - 1 - firstImpact));
}

/** How many of the impact frames a frame has reached. */
export function blowAt(frame: number, impacts: readonly number[]): number {
  return impacts.filter((impact) => frame >= impact).length;
}

/** The loaded frame closest to `frame`, the earlier one on a tie; `undefined` if none has loaded. */
export function nearestLoaded(frame: number, loaded: Iterable<number>): number | undefined {
  let best: number | undefined;
  for (const candidate of loaded) {
    const distance = Math.abs(candidate - frame);
    const bestDistance = best === undefined ? Infinity : Math.abs(best - frame);
    if (distance < bestDistance || (distance === bestDistance && candidate < (best ?? 0))) {
      best = candidate;
    }
  }
  return best;
}

/** Every frame of `count` once, nearest to `frame` first, the earlier one on a tie. */
export function loadOrder(frame: number, count: number): number[] {
  const order: number[] = [];
  for (let distance = 0; distance < count; distance++) {
    for (const candidate of distance === 0 ? [frame] : [frame - distance, frame + distance]) {
      if (candidate >= 0 && candidate < count) order.push(candidate);
    }
  }
  return order;
}

/**
 * Portrait frames for screens as tall as wide or taller: the same choice as the still frame's
 * `<picture>` media query, `(max-aspect-ratio: 1/1)`, made here on the viewport's size.
 */
export function framingFor(width: number, height: number): Framing {
  return width > height ? 'wide' : 'tall';
}

/**
 * Plays the forge intro's rendered frames as the visitor scrolls through its section (design.md
 * §4). Browser only: start it after the first render. It plays only without reduced motion and
 * while the animations are not paused (`data-motion` on the root element), follows both as they
 * change, and rests while the page is hidden. Frames load in order of distance from the current
 * one; until a frame has loaded the nearest loaded one is shown.
 */
export class FramePlayer {
  private readonly view: Window & typeof globalThis;
  private readonly document: Document;
  private readonly cleanup: (() => void)[] = [];
  /** Frames requested in the current framing, loaded or not; a failed one is not asked again. */
  private readonly requested = new Set<number>();
  private readonly loaded = new Map<number, HTMLImageElement>();
  /** Changes whenever the frames are given up, so loads that settle later are ignored. */
  private generation = 0;
  private framing: Framing | undefined;
  private playing = false;
  private blow = 0;
  private frame = 0;
  private shown: number | undefined;
  private scheduled = false;
  private loading = 0;

  constructor(private readonly options: PlayerOptions) {
    this.view = options.view;
    this.document = options.section.ownerDocument;
  }

  /** Starts following the visitor's motion settings, and plays when they allow it. */
  start(): void {
    const evaluate = (): void => this.evaluate();
    const motion = this.view.matchMedia(REDUCED_MOTION);
    motion.addEventListener('change', evaluate);
    this.cleanup.push(() => motion.removeEventListener('change', evaluate));

    const observer = new this.view.MutationObserver(evaluate);
    observer.observe(this.document.documentElement, { attributeFilter: ['data-motion'] });
    this.cleanup.push(() => observer.disconnect());

    const visibility = (): void => {
      if (this.document.visibilityState === 'visible') this.schedule();
    };
    this.document.addEventListener('visibilitychange', visibility);
    this.cleanup.push(() => this.document.removeEventListener('visibilitychange', visibility));

    this.evaluate();
  }

  /** Stops playing and listening for good. */
  stop(): void {
    this.halt();
    for (const undo of this.cleanup.splice(0)) undo();
    this.forget();
    this.framing = undefined;
  }

  private allowed(): boolean {
    return (
      !this.view.matchMedia(REDUCED_MOTION).matches &&
      this.document.documentElement.getAttribute('data-motion') !== 'paused'
    );
  }

  private evaluate(): void {
    if (this.allowed()) this.play();
    else this.halt();
  }

  private readonly onScroll = (): void => this.schedule();

  private play(): void {
    if (this.playing) return;
    this.playing = true;
    this.view.addEventListener('scroll', this.onScroll, { passive: true });
    this.view.addEventListener('resize', this.onScroll, { passive: true });
    this.emit();
    this.update();
    // Measure again once the page has laid the section out for playing (taller than one screen).
    this.schedule();
  }

  private halt(): void {
    if (!this.playing) return;
    this.playing = false;
    this.view.removeEventListener('scroll', this.onScroll);
    this.view.removeEventListener('resize', this.onScroll);
    this.shown = undefined;
    this.blow = 0;
    this.emit();
  }

  private get resting(): boolean {
    return !this.playing || this.document.visibilityState === 'hidden';
  }

  /** At most one update per animation frame, however many scroll events arrive. */
  private schedule(): void {
    if (this.resting || this.scheduled) return;
    this.scheduled = true;
    this.view.requestAnimationFrame(() => {
      this.scheduled = false;
      this.update();
    });
  }

  private update(): void {
    if (this.resting) return;
    const { count, impacts } = this.options.frames;
    const framing = framingFor(this.view.innerWidth, this.view.innerHeight);
    if (framing !== this.framing) this.useFraming(framing);

    const { top, height } = this.options.section.getBoundingClientRect();
    const progress = scrollProgress(top, height, this.view.innerHeight);
    this.frame = frameAt(progress, count, impacts[0] ?? 0);
    const blow = blowAt(this.frame, impacts);
    if (blow !== this.blow) {
      this.blow = blow;
      this.emit();
    }
    this.show();
    this.pump();
  }

  /** Another framing: forget the frames of the previous one. */
  private useFraming(framing: Framing): void {
    this.forget();
    this.framing = framing;
  }

  private forget(): void {
    this.generation++;
    this.requested.clear();
    this.loaded.clear();
    this.loading = 0;
    this.shown = undefined;
  }

  /** Draws the nearest loaded frame when it differs from the one on screen. */
  private show(): void {
    const nearest = nearestLoaded(this.frame, this.loaded.keys());
    if (nearest === undefined || nearest === this.shown) return;
    this.shown = nearest;
    // `nearest` is one of `loaded`'s own keys.
    this.options.draw(this.loaded.get(nearest)!);
  }

  /**
   * Requests the next frames, nearest to the current one first, a few at a time. A frame counts as
   * loaded once decoded, so drawing it never decodes on the main thread while scrolling.
   */
  private pump(): void {
    if (this.resting || !this.framing) return;
    const { framing, generation } = this;
    for (const frame of loadOrder(this.frame, this.options.frames.count)) {
      if (this.loading >= PARALLEL_LOADS) return;
      if (this.requested.has(frame)) continue;
      const image = new this.view.Image();
      const settle = (ok: boolean): void => {
        // Frames given up since the request (another framing, or the player stopped).
        if (generation !== this.generation) return;
        this.loading--;
        // A frame that fails stays requested, so it is not asked for again; its neighbours stand in.
        if (ok) this.loaded.set(frame, image);
        if (ok && !this.resting) this.show();
        this.pump();
      };
      this.requested.add(frame);
      this.loading++;
      image.src = `forge-intro/${framing}/${String(frame).padStart(3, '0')}.webp`;
      image.decode().then(
        () => settle(true),
        () => settle(false),
      );
    }
  }

  private emit(): void {
    this.options.onState({ playing: this.playing, blow: this.blow });
  }
}
