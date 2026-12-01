import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageSwitcher } from '../../i18n/language-switcher/language-switcher';

/**
 * Header of every page: the brand, linking home, and the site-wide controls. The section
 * navigation joins it when the first section exists; the header never links to a missing one.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, LanguageSwitcher],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {}
