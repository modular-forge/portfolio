import { TechnologyId } from '../technology/technology';

/** A visible text in every language the site is built in. */
export interface Localized {
  readonly en: string;
  readonly es: string;
}

/** Where a project stands; shown in the project's eyebrow. */
export type ProjectStatus = 'published' | 'in-development' | 'archived';

/** What kind of product a project is; shown in the project's eyebrow. */
export type ProjectKind = 'mobile-app' | 'web-app' | 'developer-tool';

/** Where a project runs; shown after its kind and status in the eyebrow. */
export type ProjectPlatform = 'android' | 'ios' | 'web' | 'cli' | 'github-actions' | 'claude-code';

/**
 * The kind of public code a project has: `open-source` is code under an open source licence;
 * `source-available` is code that is public but has no open source licence, or no licence at all.
 */
type ProjectLicence = 'open-source' | 'source-available';

/** A project's public links. The formats are checked by the compiler. */
export interface ProjectLinks {
  readonly web?: `https://${string}`;
  readonly android?: `https://play.google.com/store/apps/details?id=${string}`;
  readonly ios?: `https://apps.apple.com/${string}`;
  /** Public repositories only. */
  readonly code?: `https://github.com/${string}`;
}

/**
 * A project's cover: a typographic one (the name plus a short detail such as a command) when there
 * is no screenshot, or a screenshot under `public/projects/` with its description.
 */
export type ProjectCover =
  | { readonly detail: string }
  | {
      readonly image: `projects/${string}`;
      readonly alt: Localized;
      /** Intrinsic size in pixels, to reserve the space before the image loads. */
      readonly width: number;
      readonly height: number;
    };

/**
 * An image of a project's gallery. `image` is the full-width file under `public/projects/`; the
 * smaller widths sit beside it with the width as a suffix (`01-home-960.webp`, `01-home-320.webp`,
 * see `gallery.ts`).
 */
export interface GalleryImage {
  readonly image: `projects/${string}.webp`;
  readonly alt: Localized;
  /** Intrinsic size of the full-width file in pixels, to reserve the space before it loads. */
  readonly width: number;
  readonly height: number;
}

/** A video on YouTube: shown as its thumbnail with a play icon, linking to the video. */
interface ProjectVideo {
  readonly url: `https://youtu.be/${string}`;
  /** Its `alt` is the description of the link: it names the video, its length and YouTube. */
  readonly thumbnail: GalleryImage;
}

/** Screenshots (at most nine, dark theme) and an optional video, shown on the detail page. */
export interface ProjectMedia {
  readonly video?: ProjectVideo;
  readonly screenshots: readonly GalleryImage[];
}

/** A project of the projects list (`projects.data.ts`). */
export interface Project {
  readonly type: 'project';
  /** URL segment of the detail page: lowercase letters, digits and hyphens. */
  readonly slug: string;
  /** Product name; not translated. */
  readonly name: string;
  /** One or two sentences: card text and meta description of the detail page. */
  readonly summary: Localized;
  /** Paragraphs of the detail page, as plain text. */
  readonly description: readonly Localized[];
  readonly technologies: readonly TechnologyId[];
  readonly status: ProjectStatus;
  readonly kind: ProjectKind;
  /** Where it runs, in display order. */
  readonly platforms: readonly ProjectPlatform[];
  /** Start or release month, `YYYY-MM`. */
  readonly date: string;
  readonly links: ProjectLinks;
  /** The kind of public code, set exactly when `links.code` is. */
  readonly licence?: ProjectLicence;
  /** Cover of the card, and of the detail page when the project has no gallery. */
  readonly cover: ProjectCover;
  /** Replaces the cover on the detail page. */
  readonly gallery?: ProjectMedia;
}
