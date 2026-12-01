import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageSwitcher } from '../../i18n/language-switcher/language-switcher';
import { SectionNav } from '../section-nav/section-nav';

/**
 * Header of every page: the brand, linking home, the section navigation (which also holds the
 * theme toggle, so on phones it lives in the menu) and the language switcher.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, SectionNav, LanguageSwitcher],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {}
