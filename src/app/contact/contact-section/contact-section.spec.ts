import { TestBed } from '@angular/core/testing';
import { CONTACT_MAILTO, GITHUB_URL, LINKEDIN_URL } from '../contact';
import { ContactSection } from './contact-section';

async function render(): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(ContactSection);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ContactSection', () => {
  it('is a section reachable at #contact and labelled by its heading', async () => {
    const section = (await render()).querySelector('section')!;
    const heading = section.querySelector('h2')!;

    expect(section.id).toBe('contact');
    expect(text(heading)).toBe('Shall we talk?');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
  });

  it('invites the visitor to write with a job offer or a question', async () => {
    const invitation = (await render()).querySelector('.invitation')!;

    expect(text(invitation)).toBe(
      'If you have a job offer or a question about any of my projects, write to me.',
    );
    expect(text(invitation.querySelector('strong'))).toBe('job offer');
  });

  it('shows the address as the text of the mail link with the site subject', async () => {
    const link = (await render()).querySelector<HTMLAnchorElement>('a.email')!;

    expect(text(link)).toBe('contacto@modular-forge.dev');
    expect(link.getAttribute('href')).toBe(CONTACT_MAILTO);
  });

  it('links to LinkedIn and GitHub with the footer addresses', async () => {
    const profiles = (await render()).querySelector('.profiles')!;

    expect(text(profiles)).toBe('Also on LinkedIn and GitHub.');
    expect(Array.from(profiles.querySelectorAll('a'), (a) => a.getAttribute('href'))).toEqual([
      LINKEDIN_URL,
      GITHUB_URL,
    ]);
  });

  it('offers no other way to reach the owner', async () => {
    const hrefs = Array.from((await render()).querySelectorAll('a'), (a) => a.getAttribute('href'));

    expect(hrefs).toEqual([CONTACT_MAILTO, LINKEDIN_URL, GITHUB_URL]);
    expect(hrefs.some((href) => href?.startsWith('tel:'))).toBe(false);
  });
});
