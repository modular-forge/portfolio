import { Component, computed, input } from '@angular/core';
import { Locale } from '../../i18n/locales';
import { injectLocale } from '../localized';
import { ProjectLinks } from '../project';
import { ExternalLink } from '../../layout/external-link/external-link';

interface Badge {
  readonly href: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

/**
 * Official store artwork in `public/badges/`, unmodified except for the transparent margin trimmed
 * from the Google Play PNGs. Sizes are the files' own, so the space is reserved before they load.
 */
const GOOGLE_PLAY_SIZE: Record<Locale, { width: number; height: number }> = {
  en: { width: 564, height: 168 },
  es: { width: 646, height: 192 },
};
const APP_STORE_SIZE = { width: 120, height: 40 };

/**
 * Google Play and App Store badges for the store links a project has, in the build's language.
 * Renders nothing when the project is in no store.
 */
@Component({
  selector: 'app-store-badges',
  imports: [ExternalLink],
  templateUrl: './store-badges.html',
  styleUrl: './store-badges.scss',
})
export class StoreBadges {
  readonly links = input.required<ProjectLinks>();

  private readonly locale = injectLocale();

  protected readonly badges = computed<Badge[]>(() => {
    const { android, ios } = this.links();
    const badges: Badge[] = [];
    if (android) {
      badges.push({
        href: android,
        src: `badges/google-play-${this.locale}.png`,
        alt: $localize`:store badge|Text of the official Google Play badge, as Google words it:Get it on Google Play`,
        ...GOOGLE_PLAY_SIZE[this.locale],
      });
    }
    if (ios) {
      badges.push({
        href: ios,
        src: `badges/app-store-${this.locale}.svg`,
        alt: $localize`:store badge|Text of the official App Store badge, as Apple words it:Download on the App Store`,
        ...APP_STORE_SIZE,
      });
    }
    return badges;
  });
}
