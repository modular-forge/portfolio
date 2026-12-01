/** A visible text in every language the site is built in. */
export interface Localized {
  readonly en: string;
  readonly es: string;
}

/** Where a project stands; shown as a label on its card and detail page. */
export type ProjectStatus = 'published' | 'in-development' | 'archived';

/** What kind of product a project is; shown in the detail page's meta row. */
export type ProjectKind = 'mobile-app' | 'web-app' | 'developer-tool';

/** Technologies a project can list; each one has a name and a logo in `technology.ts`. */
export type TechnologyId =
  | 'angular'
  | 'typescript'
  | 'nodejs'
  | 'github-actions'
  | 'ionic'
  | 'capacitor'
  | 'supabase'
  | 'claude';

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

/** One entry of the projects list (`projects.data.ts`). */
export interface Project {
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
  /** Start or release month, `YYYY-MM`. */
  readonly date: string;
  readonly links: ProjectLinks;
  readonly cover: ProjectCover;
}
