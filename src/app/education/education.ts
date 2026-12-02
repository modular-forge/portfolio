import { Localized } from '../projects/project';
import { TechnologyId } from '../technology/technology';

/** A completed course of study. */
export interface Study {
  readonly from: number;
  readonly to: number;
  readonly title: Localized;
  readonly school: Localized;
}

/** A language the owner speaks, with its level. */
export interface Language {
  readonly name: Localized;
  readonly level: Localized;
}

/** A piece of running text; `strong` parts are emphasised. */
export interface TextPart {
  readonly text: string;
  readonly strong?: boolean;
}

/** A group of technologies under a heading, such as "Back end". */
export interface TechnologyGroup {
  readonly title: Localized;
  readonly technologies: readonly TechnologyId[];
}
