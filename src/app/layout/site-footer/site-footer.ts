import { Component } from '@angular/core';
import { CONTACT_EMAIL, CONTACT_MAILTO, GITHUB_URL, LINKEDIN_URL } from '../../contact/contact';
import { ExternalLink } from '../external-link/external-link';
import { ForgeScene } from '../forge-scene/forge-scene';

/**
 * Footer of every page: the forge scene, then a bar with the copyright, the contact address and the
 * owner's profiles.
 */
@Component({
  selector: 'app-site-footer',
  imports: [ExternalLink, ForgeScene],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  // Prerendering runs at build time, so the published year is the build year.
  protected readonly year = new Date().getFullYear();
  protected readonly email = CONTACT_EMAIL;
  protected readonly linkedin = LINKEDIN_URL;
  protected readonly github = GITHUB_URL;
  protected readonly mailto = CONTACT_MAILTO;
}
