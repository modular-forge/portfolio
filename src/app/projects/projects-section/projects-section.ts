import { Component } from '@angular/core';
import { ProjectsCarousel } from '../projects-carousel/projects-carousel';
import { isProject } from '../entry';
import { ENTRIES } from '../projects.data';

/** The home page's projects section: heading, introduction and the projects carousel. */
@Component({
  selector: 'app-projects-section',
  imports: [ProjectsCarousel],
  templateUrl: './projects-section.html',
  styleUrl: './projects-section.scss',
})
export class ProjectsSection {
  protected readonly projects = ENTRIES.filter(isProject);
}
