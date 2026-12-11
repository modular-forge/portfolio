import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ArticleCard } from '../article-card/article-card';
import { Entry } from '../entry';
import { ProjectCard } from '../project-card/project-card';

/** Quiet time after the last `scroll` event that counts as settled where `scrollend` is missing. */
const SETTLE_DELAY_MS = 120;

/** Distance in px under which two scroll positions count as the same (sub-pixel rounding). */
const EDGE_TOLERANCE = 1;

/**
 * The entries, projects and articles, in one horizontal row that scrolls sideways and snaps to a
 * card, with previous and next buttons and a polite status for assistive technology. Native
 * scrolling works on its own (also before the app starts); the buttons only add a way to move one
 * card at a time, and stay hidden until the browser has measured that the row overflows.
 */
@Component({
  selector: 'app-projects-carousel',
  imports: [ArticleCard, ProjectCard],
  templateUrl: './projects-carousel.html',
  styleUrl: './projects-carousel.scss',
})
export class ProjectsCarousel {
  /** The entries to show, in display order. */
  readonly entries = input.required<readonly Entry[]>();

  private readonly view = inject(DOCUMENT).defaultView;
  private readonly destroyRef = inject(DestroyRef);
  private readonly track = viewChild.required<ElementRef<HTMLUListElement>>('track');
  private readonly previous = viewChild.required<ElementRef<HTMLButtonElement>>('previous');
  private readonly next = viewChild.required<ElementRef<HTMLButtonElement>>('next');

  protected readonly overflows = signal(false);
  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);
  protected readonly status = signal('');

  /** The card a button click is scrolling to, until the row settles. */
  private pending: number | null = null;
  /** The card the row last came to rest on. */
  private settled = 0;

  constructor() {
    afterNextRender(() => {
      this.measure();
      if (this.view && 'onscrollend' in this.view) this.listenForScrollend();
      else this.listenForQuietScroll();
      this.observeSize();
    });
  }

  /** A slide's position for assistive technology, as in "2 of 3". */
  protected slideLabel(position: number, count: number): string {
    return $localize`:projects carousel|Accessible label of one project card, its position in the row, as in 2 of 3:${position}:POSITION: of ${count}:COUNT:`;
  }

  /**
   * Scrolls the row to the next card start back (`-1`) or forward (`1`) from where it is, or from
   * where a click in flight is taking it. Card starts past the row's end count as its end, so near
   * the end of a wide row several cards share one position and the step skips to a real move.
   */
  protected go(step: -1 | 1): void {
    const track = this.track().nativeElement;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const stops = this.cardStarts().map((start) => Math.min(start, maxScroll));
    const from = this.pending === null ? track.scrollLeft : (stops[this.pending] ?? 0);
    let target = -1;
    stops.forEach((stop, index) => {
      if (step > 0 && target < 0 && stop > from + EDGE_TOLERANCE) target = index;
      if (step < 0 && stop < from - EDGE_TOLERANCE) target = index;
    });
    // Nowhere to go: no scroll would start, so no settle would clear a pending target.
    if (target < 0) return;

    this.pending = target;
    const reduce = this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    track.scrollTo({ left: stops[target], behavior: reduce ? 'auto' : 'smooth' });
  }

  private listenForScrollend(): void {
    this.listen('scrollend', () => this.settle());
  }

  /** `scrollend` is only Newly available: settle once scrolling has been quiet for a moment. */
  private listenForQuietScroll(): void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    this.listen('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(() => this.settle(), SETTLE_DELAY_MS);
    });
    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }

  private listen(event: 'scrollend' | 'scroll', handler: () => void): void {
    const track = this.track().nativeElement;
    track.addEventListener(event, handler, { passive: true });
    this.destroyRef.onDestroy(() => track.removeEventListener(event, handler));
  }

  /** The overflow changes with the row's width and with the cards' own size (fonts, content). */
  private observeSize(): void {
    const Observer = this.view?.ResizeObserver;
    if (!Observer) return;
    const track = this.track().nativeElement;
    const observer = new Observer(() => this.measure());
    observer.observe(track);
    for (const card of Array.from(track.children)) observer.observe(card);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  /** The row has come to rest: update the buttons, move focus off a disabled one and announce. */
  private settle(): void {
    this.pending = null;
    this.measure();

    // The buttons are still enabled here ([disabled] is applied at the next render), so focus can
    // move to the other one before the focused one is disabled and drops it.
    const previous = this.previous().nativeElement;
    const next = this.next().nativeElement;
    const focused = previous.ownerDocument.activeElement;
    if (focused === previous && this.atStart()) next.focus();
    if (focused === next && this.atEnd()) previous.focus();

    const starts = this.cardStarts();
    const current = this.currentCard(starts);
    if (current !== this.settled) {
      this.settled = current;
      this.status.set(this.restingAnnouncement(current, starts.length));
    }
  }

  /** What to announce when the row rests on a card: its type and position ("Article 4 of 4"). */
  private restingAnnouncement(index: number, count: number): string {
    const position = index + 1;
    return this.entries()[index]?.type === 'article'
      ? $localize`:projects carousel|Announcement after the row of cards stops on an article's card, as in Article 4 of 4:Article ${position}:POSITION: of ${count}:COUNT:`
      : $localize`:projects carousel|Announcement after the row of project cards stops on a card, as in Project 2 of 3:Project ${position}:POSITION: of ${count}:COUNT:`;
  }

  /** Reads the row's size and position: whether it overflows and whether it is at an end. */
  private measure(): void {
    const track = this.track().nativeElement;
    const maxScroll = track.scrollWidth - track.clientWidth;
    this.overflows.set(maxScroll > EDGE_TOLERANCE);
    this.atStart.set(track.scrollLeft <= EDGE_TOLERANCE);
    this.atEnd.set(track.scrollLeft >= maxScroll - EDGE_TOLERANCE);

    // The buttons are about to be hidden: keep keyboard focus in the carousel.
    const focused = track.ownerDocument.activeElement;
    const control =
      focused === this.previous().nativeElement || focused === this.next().nativeElement;
    if (!this.overflows() && control) track.focus();
  }

  /**
   * Where each card starts in scroll coordinates, measured from the first card. That is the scroll
   * position that snaps the card to the start as long as the track has no inline padding (or a
   * scroll-padding equal to it), which the styles keep.
   */
  private cardStarts(): number[] {
    const cards = Array.from(this.track().nativeElement.children) as HTMLElement[];
    const origin = cards[0]?.offsetLeft ?? 0;
    return cards.map((card) => card.offsetLeft - origin);
  }

  /**
   * The card in place: the one whose start is nearest to the scroll position, or the last one at
   * the end of the row, where the last cards are all visible but cannot reach the start.
   */
  private currentCard(starts: readonly number[]): number {
    if (this.atEnd() && this.overflows()) return starts.length - 1;
    const left = this.track().nativeElement.scrollLeft;
    let nearest = 0;
    starts.forEach((start, index) => {
      if (Math.abs(start - left) < Math.abs((starts[nearest] ?? 0) - left)) nearest = index;
    });
    return nearest;
  }
}
