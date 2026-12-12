import { Component, computed, input } from '@angular/core';
import { Project } from '../project';
import { kindLabel, platformLabel, statusLabel } from '../project-labels';

interface EyebrowItem {
  readonly key: string;
  readonly label: string;
  readonly isType: boolean;
  readonly isStatus: boolean;
  readonly isPublished: boolean;
}

/**
 * The one-line eyebrow of a project: an optional type tag (the card's "Project"), then its kind,
 * status and platforms, separated by a dot that screen readers skip.
 */
@Component({
  selector: 'app-project-eyebrow',
  templateUrl: './project-eyebrow.html',
  styleUrl: './project-eyebrow.scss',
})
export class ProjectEyebrow {
  readonly project = input.required<Project>();
  readonly type = input<string>();

  protected readonly items = computed<readonly EyebrowItem[]>(() => {
    const { kind, status, platforms } = this.project();
    const type = this.type();
    const item = (key: string, label: string): EyebrowItem => ({
      key,
      label,
      isType: false,
      isStatus: false,
      isPublished: false,
    });
    return [
      ...(type ? [{ ...item('type', type), isType: true }] : []),
      item('kind', kindLabel(kind)),
      {
        ...item('status', statusLabel(status)),
        isStatus: true,
        isPublished: status === 'published',
      },
      ...platforms.map((platform) => item(`platform-${platform}`, platformLabel(platform))),
    ];
  });
}
