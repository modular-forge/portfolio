import { Component, input } from '@angular/core';
import { Project } from '../project';

/**
 * The facts strip of a project: when it started and the kind of its code, read from `licence`:
 * open source, source available (public without an open source licence) or, with no licence,
 * private.
 */
@Component({
  selector: 'app-project-facts',
  templateUrl: './project-facts.html',
  styleUrl: './project-facts.scss',
})
export class ProjectFacts {
  readonly project = input.required<Project>();
}
