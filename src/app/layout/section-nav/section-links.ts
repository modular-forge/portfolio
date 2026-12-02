/** A link of the header's section navigation: a fragment of the home page and its label. */
export interface SectionLink {
  /** `id` of the section on the home page. */
  readonly fragment: string;
  readonly label: string;
}

/** Home page sections, in page order. A new section adds its entry here. */
export const SECTION_LINKS: readonly SectionLink[] = [
  {
    fragment: 'experience',
    label: $localize`:section navigation|Header link to the experience section of the home page:Experience`,
  },
  {
    fragment: 'education',
    label: $localize`:section navigation|Header link to the education section of the home page:Education`,
  },
  {
    fragment: 'projects',
    label: $localize`:section navigation|Header link to the projects section of the home page:Projects`,
  },
  {
    fragment: 'contact',
    label: $localize`:section navigation|Header link to the contact section of the home page:Contact`,
  },
];
