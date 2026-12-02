import { Component } from '@angular/core';
import { CONTACT_EMAIL, CONTACT_MAILTO, GITHUB_URL, LINKEDIN_URL } from '../contact';
import { ExternalLink } from '../../layout/external-link/external-link';

/** The home page's last section: an invitation to write, the address and the profiles. */
@Component({
  selector: 'app-contact-section',
  imports: [ExternalLink],
  templateUrl: './contact-section.html',
  styleUrl: './contact-section.scss',
})
export class ContactSection {
  protected readonly email = CONTACT_EMAIL;
  protected readonly mailto = CONTACT_MAILTO;
  protected readonly linkedin = LINKEDIN_URL;
  protected readonly github = GITHUB_URL;
}
