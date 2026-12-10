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

/** One phrase of the headline; the intro shows one per hammer blow. */
interface Phrase {
  readonly words: readonly Word[];
}

// Three whole phrases for the translator, in order; together they read as one sentence. The
// template splits them into words for the animation.
const HEADLINE = [
  $localize`:home headline|First phrase of the home page heading, shown on the first hammer blow:I build mobile and full-stack apps`,
  $localize`:home headline|Second phrase of the home page heading, shown on the second hammer blow:with Angular,`,
  $localize`:home headline|Closing phrase of the home page heading, shown with emphasis on the third hammer blow:from idea to store.`,
];

function words(text: string, emphasis: boolean, offset: number): Word[] {
  return text
    .split(/\s+/)
    .filter((word) => word !== '')
    .map((word, i) => ({ text: word, emphasis, index: offset + i }));
}

/** The phrases split into words, numbered in order for the staggered rise; the last is emphasised. */
function headlinePhrases(): Phrase[] {
  const phrases: Phrase[] = [];
  let offset = 0;
  HEADLINE.forEach((text, i) => {
    const phrase = { words: words(text, i === HEADLINE.length - 1, offset) };
    offset += phrase.words.length;
    phrases.push(phrase);
  });
  return phrases;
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
  protected readonly headline = HEADLINE.join(' ');

  protected readonly phrases: readonly Phrase[] = headlinePhrases();

  protected readonly photoAlt = $localize`:portrait alt|Description of the owner's photo on the home page:Jesús García Pérez smiling, outdoors among trees`;
}
