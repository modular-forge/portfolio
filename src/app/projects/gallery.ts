import { GalleryImage } from './project';

/** Smaller widths every gallery image also has: the strip's thumbnail and narrow screens. */
export const GALLERY_WIDTHS = [320, 960] as const;

export type GalleryWidth = (typeof GALLERY_WIDTHS)[number];

/** Path of a gallery image at a smaller width: `projects/a/01-home.webp` → `…/01-home-960.webp`. */
export function resized(image: GalleryImage['image'], width: GalleryWidth): string {
  return image.replace(/\.webp$/, `-${width}.webp`);
}
