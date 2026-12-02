import { Component } from '@angular/core';
import { injectLocale, injectLocalized } from '../../projects/localized';
import { TechnologyBadge } from '../../technology/technology-badge/technology-badge';
import { LANGUAGES, STACK_SUMMARY, STUDIES, TECHNOLOGY_GROUPS } from '../education.data';

/** The home page's education section: studies, languages and technical background. */
@Component({
  selector: 'app-education-section',
  imports: [TechnologyBadge],
  templateUrl: './education-section.html',
  styleUrl: './education-section.scss',
})
export class EducationSection {
  private readonly localized = injectLocalized();

  protected readonly studies = STUDIES.map((study) => ({
    ...study,
    title: this.localized(study.title),
    school: this.localized(study.school),
  }));

  protected readonly languages = LANGUAGES.map(({ name, level }) => ({
    name: this.localized(name),
    level: this.localized(level),
  }));

  protected readonly summary = STACK_SUMMARY[injectLocale()];

  protected readonly groups = TECHNOLOGY_GROUPS.map((group) => ({
    ...group,
    title: this.localized(group.title),
  }));
}
