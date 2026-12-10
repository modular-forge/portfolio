import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContactSection } from '../contact/contact-section/contact-section';
import { EducationSection } from '../education/education-section/education-section';
import { ExperienceSection } from '../experience/experience-section/experience-section';
import { ProjectsSection } from '../projects/projects-section/projects-section';
import { ForgeIntro } from './forge-intro/forge-intro';

/** Home page: who I am, what I build and what job I am looking for. */
@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    ForgeIntro,
    ExperienceSection,
    EducationSection,
    ProjectsSection,
    ContactSection,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly photoAlt = $localize`:portrait alt|Description of the owner's photo on the home page:Jesús García Pérez smiling, outdoors among trees`;
}
