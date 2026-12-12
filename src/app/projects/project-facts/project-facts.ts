import { Component, input } from '@angular/core';
import { Project } from '../project';

/** The facts strip of a project: when it started and whether its code is open source or private. */
@Component({
  selector: 'app-project-facts',
  templateUrl: './project-facts.html',
  styleUrl: './project-facts.scss',
})
export class ProjectFacts {
  readonly project = input.required<Project>();
}
