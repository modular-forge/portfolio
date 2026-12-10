import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContactSection } from '../contact/contact-section/contact-section';
import { EducationSection } from '../education/education-section/education-section';
import { ExperienceSection } from '../experience/experience-section/experience-section';
import { ProjectsSection } from '../projects/projects-section/projects-section';

/** One word of the headline, styled and animated on its own. */
interface Word {
  readonly text: string;
  readonly emphasis: boolean;
  readonly index: number;
}

// Two whole sentences for the translator; the template splits them into words for the animation.
const HEADLINE = $localize`:home headline|First part of the home page heading, before the emphasised words:I build mobile and full-stack apps with Angular,`;
const HEADLINE_EMPHASIS = $localize`:home headline|Closing words of the home page heading, shown with emphasis:from idea to store.`;

function words(text: string, emphasis: boolean, offset: number): Word[] {
  return text
    .split(/\s+/)
    .filter((word) => word !== '')
    .map((word, i) => ({ text: word, emphasis, index: offset + i }));
}

/** The plain words, then the emphasised ones, numbered in order for the staggered rise. */
function headlineWords(): Word[] {
  const plain = words(HEADLINE, false, 0);
  return [...plain, ...words(HEADLINE_EMPHASIS, true, plain.length)];
}

/** Home page: who I am, what I build and what job I am looking for. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, ExperienceSection, EducationSection, ProjectsSection, ContactSection],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  /** The heading as one sentence, for assistive technology and search engines. */
  protected readonly headline = `${HEADLINE} ${HEADLINE_EMPHASIS}`;

  protected readonly words: readonly Word[] = headlineWords();

  protected readonly photoAlt = $localize`:portrait alt|Description of the owner's photo on the home page:Jesús García Pérez smiling, outdoors among trees`;
}
