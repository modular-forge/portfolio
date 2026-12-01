import { Component, computed, input } from '@angular/core';
import { TechnologyId } from '../project';
import { technology as technologyDetails } from '../technology';

/** A technology's name with its logo; the logo is decorative, the name identifies it. */
@Component({
  selector: 'app-technology-badge',
  templateUrl: './technology-badge.html',
  styleUrl: './technology-badge.scss',
})
export class TechnologyBadge {
  readonly technology = input.required<TechnologyId>();

  protected readonly details = computed(() => technologyDetails(this.technology()));
}
