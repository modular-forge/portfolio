import { Component } from '@angular/core';
import { CONTACT_EMAIL, contactMailto } from '../../contact/contact';

/** Footer of every page: copyright and the contact address. */
@Component({
  selector: 'app-site-footer',
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
})
export class SiteFooter {
  // Prerendering runs at build time, so the published year is the build year.
  protected readonly year = new Date().getFullYear();
  protected readonly email = CONTACT_EMAIL;
  protected readonly mailto = contactMailto(
    $localize`:contact email subject|Subject pre-filled when a visitor writes from the site:Contact from modular-forge.dev`,
  );
}
