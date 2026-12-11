import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

/** Distance in px under which the code counts as fitting its box (sub-pixel rounding). */
const FIT_TOLERANCE = 1;

/**
 * A code excerpt of an article, shown as written in its own box. A long line scrolls the box
 * sideways, never the page; while it does, the box takes the keyboard focus so it can be scrolled
 * with the arrow keys. A box whose code fits adds no tab stop.
 */
@Component({
  selector: 'app-article-code',
  templateUrl: './article-code.html',
  styleUrl: './article-code.scss',
})
export class ArticleCode {
  readonly code = input.required<string>();
  /** What the excerpt shows, such as the file it comes from; already in the page's language. */
  readonly label = input<string>();
  /** Id for the label, unique on the page; the box is named by the label it points to. */
  readonly labelId = input.required<string>();

  /** The box's own name, only when there is no label to point to. */
  protected readonly fallbackName = computed(() =>
    this.label()
      ? null
      : $localize`:article page|Accessible name of a code excerpt in an article when it has no label of its own:Code excerpt`,
  );

  /** Whether the code is wider than its box. Measured in the browser only. */
  protected readonly scrolls = signal(false);

  private readonly view = inject(DOCUMENT).defaultView;
  private readonly destroyRef = inject(DestroyRef);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  constructor() {
    afterNextRender(() => {
      this.measure();
      const Observer = this.view?.ResizeObserver;
      if (!Observer) return;
      const observer = new Observer(() => this.measure());
      // The box changes with the page; the code changes with its font, which may arrive later.
      observer.observe(this.box().nativeElement);
      observer.observe(this.content().nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private measure(): void {
    const box = this.box().nativeElement;
    this.scrolls.set(box.scrollWidth > box.clientWidth + FIT_TOLERANCE);
  }
}
