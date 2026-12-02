import { Component, input } from '@angular/core';
import { ProjectCard } from '../project-card/project-card';
import { Project } from '../project';

/**
 * The projects in one horizontal row that scrolls sideways and snaps to a card, with previous and
 * next buttons and a polite status for assistive technology. Native scrolling works on its own
 * (also before the app starts); the buttons only add a way to move one card at a time.
 */
@Component({
  selector: 'app-projects-carousel',
  imports: [ProjectCard],
  templateUrl: './projects-carousel.html',
  styleUrl: './projects-carousel.scss',
})
export class ProjectsCarousel {
  /** The projects to show, in display order. */
  readonly projects = input.required<readonly Project[]>();

  /** A slide's position for assistive technology, as in "2 of 3". */
  protected slideLabel(position: number, count: number): string {
    return $localize`:projects carousel|Accessible label of one project card, its position in the row, as in 2 of 3:${position}:POSITION: of ${count}:COUNT:`;
  }
}
