import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ExternalLink } from '../../layout/external-link/external-link';
import { resized } from '../gallery';
import { injectLocalized } from '../localized';
import { GalleryImage, ProjectMedia } from '../project';

/** Width of the strip's thumbnails, in pixels (the `-320` files). */
const THUMB_WIDTH = 320;

/** The only origin the site frames (`frame-src` in `scripts/csp.mjs`). */
const EMBED_ORIGIN = 'https://www.youtube-nocookie.com';

/** The form of every video address in the data (`ProjectVideo['url']`). */
const VIDEO_PREFIX = 'https://youtu.be/';

/** How long each item stays in the viewer while the gallery changes on its own. */
const AUTOPLAY_MS = 4000;

/** A YouTube video id: 11 letters, digits, `-` or `_`. Anything else is never embedded. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** One item of the gallery, as the template shows it. */
interface Item {
  /** Set for the video: its YouTube address. */
  readonly url?: string;
  /** Set for a video that can play in the page: the player's address (see `embedUrl`). */
  readonly embed?: string;
  /** Name of the strip's thumbnail. */
  readonly label: string;
  /** Description of the image in the viewer (for the video, the link's name). */
  readonly alt: string;
  readonly src: GalleryImage['image'];
  readonly srcset: string;
  readonly width: number;
  readonly height: number;
  readonly thumb: string;
  readonly thumbHeight: number;
}

/**
 * A project's screenshots and video on its detail page: a viewer with the current item and a
 * strip of thumbnails below it. The video, when there is one, comes first: its thumbnail is a
 * play button that loads the YouTube player in the viewer, so nothing is requested from YouTube
 * before the visitor asks, and a link to watch it on YouTube stays below. Only the current item's
 * full image is in the page.
 *
 * Arrows on the viewer's edges move through the items in a loop. Once the page has started, the
 * viewer also moves on every 4 seconds: it waits while the pointer or keyboard focus is in the
 * gallery, stops for good as soon as the visitor picks an item, uses an arrow or plays the video,
 * and never starts when the visitor asks for reduced motion.
 *
 * Plain `<img>` with its own `srcset`, as in `ProjectCover`: the smaller widths are committed
 * files named by `resized()`, which `NgOptimizedImage` would only reach through a custom loader.
 * The viewer's `sizes` follows the detail page's content width (`--content-max`, 75rem).
 */
@Component({
  selector: 'app-project-gallery',
  imports: [ExternalLink, NgTemplateOutlet],
  templateUrl: './project-gallery.html',
  styleUrl: './project-gallery.scss',
  host: {
    '(pointerenter)': 'pointerInside.set(true)',
    '(pointerleave)': 'pointerInside.set(false)',
    '(focusin)': 'focusInside.set(true)',
    '(focusout)': 'focusLeft($event)',
  },
})
export class ProjectGallery {
  readonly gallery = input.required<ProjectMedia>();
  /** Project name, for the name of the video's thumbnail. */
  readonly name = input.required<string>();

  private readonly localized = injectLocalized();
  private readonly sanitizer = inject(DomSanitizer);
  private readonly injector = inject(Injector);
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly view = inject(DOCUMENT).defaultView;

  /** `off` until the page has started (and during prerender), then `running` until `stopped`. */
  private readonly autoplay = signal<'off' | 'running' | 'stopped'>('off');
  protected readonly pointerInside = signal(false);
  protected readonly focusInside = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // Every supported browser has matchMedia; test DOMs may not, so treat its absence as "no".
      const reduce = this.view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (reduce || this.items().length < 2) {
        this.autoplay.set('stopped');
        return;
      }
      this.autoplay.set('running');
      this.timer = setInterval(() => this.tick(), AUTOPLAY_MS);
      destroyRef.onDestroy(() => clearInterval(this.timer));
    });
  }

  protected readonly items = computed<readonly Item[]>(() => {
    const { video, screenshots } = this.gallery();
    const shots = screenshots.map((image) => {
      const alt = this.localized(image.alt);
      return toItem(image, alt, alt);
    });
    if (!video) return shots;
    const label = $localize`:project gallery|Name of the thumbnail that shows a project's video in the gallery viewer; the project name follows:Video: ${this.name()}:NAME:`;
    return [
      {
        ...toItem(video.thumbnail, label, this.localized(video.thumbnail.alt)),
        url: video.url,
        embed: embedUrl(video.url),
      },
      ...shots,
    ];
  });

  /** Index of the item in the viewer; back to the first when the gallery changes. */
  protected readonly selected = linkedSignal({ source: this.gallery, computation: () => 0 });

  protected readonly current = computed(() => this.items()[this.selected()]);

  /**
   * The player's address while the video plays; cleared whenever another item or another gallery
   * is shown (the component may be reused for the next project with the same index selected).
   */
  protected readonly playing = linkedSignal<unknown, SafeResourceUrl | null>({
    source: () => [this.gallery(), this.selected()],
    computation: () => null,
  });

  protected readonly playerTitle = computed(
    () =>
      $localize`:project gallery|Accessible name of the embedded YouTube player of a project's video; the project name follows:Video player: ${this.name()}:NAME:`,
  );

  /** Shows the item the visitor picked in the strip. */
  protected choose(index: number): void {
    this.stop();
    this.selected.set(index);
  }

  /** Shows the next (`1`) or previous (`-1`) item, looping at both ends. */
  protected step(direction: 1 | -1): void {
    this.stop();
    this.move(direction);
  }

  /** Loads the player in the viewer and moves focus into it. */
  protected play(): void {
    const embed = this.current().embed;
    if (!embed) return;
    this.stop();
    this.playing.set(trustEmbed(this.sanitizer, embed));
    afterNextRender(() => this.frame()?.nativeElement.focus(), { injector: this.injector });
  }

  /** Focus left an element of the gallery; it is still inside if it went to another one. */
  protected focusLeft(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.host.nativeElement.contains(next)) {
      this.focusInside.set(false);
    }
  }

  private tick(): void {
    if (this.autoplay() === 'running' && !this.pointerInside() && !this.focusInside()) {
      this.move(1);
    }
  }

  private move(direction: 1 | -1): void {
    const count = this.items().length;
    this.selected.update((index) => (index + direction + count) % count);
  }

  /** Any choice by the visitor ends the automatic change for good. */
  private stop(): void {
    this.autoplay.set('stopped');
    clearInterval(this.timer);
  }
}

/**
 * The player's address for a `https://youtu.be/<id>` link, or `undefined` when the id is not a
 * well-formed YouTube id. Only the validated id is interpolated into a constant origin.
 */
function embedUrl(url: string): string | undefined {
  if (!url.startsWith(VIDEO_PREFIX)) return undefined;
  const id = url.slice(VIDEO_PREFIX.length);
  return VIDEO_ID.test(id) ? `${EMBED_ORIGIN}/embed/${id}?autoplay=1&rel=0` : undefined;
}

/**
 * The site's one use of `bypassSecurityTrustResourceUrl` (the narrow exception in
 * `.claude/rules/angular.md`): `embed` comes only from `embedUrl`, a constant origin plus an id
 * validated against `VIDEO_ID` from the repository's data, never from visitor or remote input. The
 * Content-Security-Policy also allows frames from that origin only. Covered by
 * `project-gallery.spec.ts` (player address and the malformed addresses that are never embedded).
 */
function trustEmbed(sanitizer: DomSanitizer, embed: string): SafeResourceUrl {
  return sanitizer.bypassSecurityTrustResourceUrl(embed);
}

function toItem(image: GalleryImage, label: string, alt: string): Item {
  const { image: src, width, height } = image;
  return {
    label,
    alt,
    src,
    srcset: `${resized(src, 960)} 960w, ${src} ${width}w`,
    width,
    height,
    thumb: resized(src, THUMB_WIDTH),
    thumbHeight: Math.round((height * THUMB_WIDTH) / width),
  };
}
