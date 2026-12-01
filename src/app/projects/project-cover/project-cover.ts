import { Component, computed, input } from '@angular/core';
import { ProjectCover as Cover } from '../project';
import { injectLocalized } from '../localized';

/**
 * A project's cover: its screenshot, or a typographic one (name and a short detail) when it has
 * none. The typographic cover repeats the name of the heading next to it, so it is hidden from
 * assistive technology. The aspect ratio comes from the parent through `--cover-ratio`.
 */
@Component({
  selector: 'app-project-cover',
  templateUrl: './project-cover.html',
  styleUrl: './project-cover.scss',
})
export class ProjectCover {
  readonly cover = input.required<Cover>();
  readonly name = input.required<string>();
  /** `lazy` below the fold (cards); `eager` for the detail page's main image. */
  readonly loading = input<'lazy' | 'eager'>('lazy');

  private readonly localized = injectLocalized();

  protected readonly image = computed(() => {
    const cover = this.cover();
    return 'image' in cover ? { ...cover, alt: this.localized(cover.alt) } : null;
  });

  protected readonly detail = computed(() => {
    const cover = this.cover();
    return 'detail' in cover ? cover.detail : null;
  });
}
