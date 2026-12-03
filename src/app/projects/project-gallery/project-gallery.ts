import { Component, computed, input, linkedSignal } from '@angular/core';
import { ExternalLink } from '../../layout/external-link/external-link';
import { resized } from '../gallery';
import { injectLocalized } from '../localized';
import { GalleryImage, ProjectMedia } from '../project';

/** Width of the strip's thumbnails, in pixels (the `-320` files). */
const THUMB_WIDTH = 320;

/** One item of the gallery, as the template shows it. */
interface Item {
  /** Set for the video: the viewer links to it instead of showing a still. */
  readonly url?: string;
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
 * strip of thumbnails below it. The video, when there is one, comes first and opens on YouTube in
 * a new tab; it is never embedded. Only the current item's full image is in the page.
 *
 * Plain `<img>` with its own `srcset`, as in `ProjectCover`: the smaller widths are committed
 * files named by `resized()`, which `NgOptimizedImage` would only reach through a custom loader.
 * The viewer's `sizes` follows the detail page's content width (`--content-max`, 75rem).
 */
@Component({
  selector: 'app-project-gallery',
  imports: [ExternalLink],
  templateUrl: './project-gallery.html',
  styleUrl: './project-gallery.scss',
})
export class ProjectGallery {
  readonly gallery = input.required<ProjectMedia>();
  /** Project name, for the name of the video's thumbnail. */
  readonly name = input.required<string>();

  private readonly localized = injectLocalized();

  protected readonly items = computed<readonly Item[]>(() => {
    const { video, screenshots } = this.gallery();
    const shots = screenshots.map((image) => {
      const alt = this.localized(image.alt);
      return toItem(image, alt, alt);
    });
    if (!video) return shots;
    const label = $localize`:project gallery|Name of the thumbnail that shows a project's video in the gallery viewer; the project name follows:Video: ${this.name()}:NAME:`;
    return [
      { ...toItem(video.thumbnail, label, this.localized(video.thumbnail.alt)), url: video.url },
      ...shots,
    ];
  });

  /** Index of the item in the viewer; back to the first when the gallery changes. */
  protected readonly selected = linkedSignal({ source: this.gallery, computation: () => 0 });

  protected readonly current = computed(() => this.items()[this.selected()]);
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
