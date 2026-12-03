import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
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
 * Plain `<img>` with its own `srcset`, as in `ProjectCover`: the smaller widths are committed
 * files named by `resized()`, which `NgOptimizedImage` would only reach through a custom loader.
 * The viewer's `sizes` follows the detail page's content width (`--content-max`, 75rem).
 */
@Component({
  selector: 'app-project-gallery',
  imports: [ExternalLink, NgTemplateOutlet],
  templateUrl: './project-gallery.html',
  styleUrl: './project-gallery.scss',
})
export class ProjectGallery {
  readonly gallery = input.required<ProjectMedia>();
  /** Project name, for the name of the video's thumbnail. */
  readonly name = input.required<string>();

  private readonly localized = injectLocalized();
  private readonly sanitizer = inject(DomSanitizer);
  private readonly injector = inject(Injector);
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');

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

  /** Loads the player in the viewer and moves focus into it. */
  protected play(): void {
    const embed = this.current().embed;
    if (!embed) return;
    this.playing.set(trustEmbed(this.sanitizer, embed));
    afterNextRender(() => this.frame()?.nativeElement.focus(), { injector: this.injector });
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
