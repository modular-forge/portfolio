import { Localized } from '../projects/project';

/** A real case from the owner's work: context, problem, what the owner did and the result. */
export interface ExperienceCase {
  /** Employer the case belongs to; not translated. */
  readonly employer: string;
  /** The client, described without naming it. */
  readonly client: Localized;
  readonly title: Localized;
  readonly context: Localized;
  readonly problem: Localized;
  readonly action: Localized;
  readonly result: Localized;
}

/** A position in the career timeline. */
export interface Position {
  readonly from: number;
  /** `null` for the current position. */
  readonly to: number | null;
  readonly role: Localized;
  readonly employer: string;
}
