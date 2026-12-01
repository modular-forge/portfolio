import { Component } from '@angular/core';
import { ProjectCard } from '../project-card/project-card';
import { PROJECTS } from '../projects.data';

/** The home page's projects section: heading, introduction and one card per project. */
@Component({
  selector: 'app-projects-section',
  imports: [ProjectCard],
  templateUrl: './projects-section.html',
  styleUrl: './projects-section.scss',
})
export class ProjectsSection {
  protected readonly projects = PROJECTS;
}
