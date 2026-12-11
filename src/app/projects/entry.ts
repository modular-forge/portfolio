import { Article } from './article';
import { Project } from './project';

/** One entry of the projects list, told apart by `type`: a project or an article. */
export type Entry = Project | Article;

/** Whether an entry is a project; narrows the type. */
export function isProject(entry: Entry): entry is Project {
  return entry.type === 'project';
}
