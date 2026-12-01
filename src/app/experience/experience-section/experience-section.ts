import { Component } from '@angular/core';
import { injectLocalized } from '../../projects/localized';
import { CASES, DAY_TO_DAY, POSITIONS } from '../experience.data';

/** The home page's experience section: real cases, day to day and the career timeline. */
@Component({
  selector: 'app-experience-section',
  templateUrl: './experience-section.html',
  styleUrl: './experience-section.scss',
})
export class ExperienceSection {
  private readonly localized = injectLocalized();

  protected readonly cases = CASES.map((item) => ({
    employer: item.employer,
    client: this.localized(item.client),
    title: this.localized(item.title),
    context: this.localized(item.context),
    problem: this.localized(item.problem),
    action: this.localized(item.action),
    result: this.localized(item.result),
  }));

  protected readonly dayToDay = DAY_TO_DAY.map((item) => this.localized(item));

  protected readonly positions = POSITIONS.map((position) => ({
    ...position,
    role: this.localized(position.role),
  }));
}
