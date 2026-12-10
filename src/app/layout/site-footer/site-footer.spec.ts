import { TestBed } from '@angular/core/testing';
import { LINKEDIN_URL } from '../../contact/contact';
import { SiteFooter } from './site-footer';

async function render(): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(SiteFooter);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('SiteFooter', () => {
  it('shows the copyright with the current year', async () => {
    const footer = await render();
    expect(footer.textContent).toContain(`© ${new Date().getFullYear()} modular-forge`);
  });

  it('shows the contact address as the text of a mailto link', async () => {
    const link = (await render()).querySelector('a.email');
    expect(link?.textContent.trim()).toBe('contacto@modular-forge.dev');
    expect(link?.getAttribute('href')).toBe(
      'mailto:contacto@modular-forge.dev?subject=Contact%20from%20modular-forge.dev',
    );
  });

  it('links to the LinkedIn profile and the GitHub organisation after the address', async () => {
    const links = Array.from((await render()).querySelectorAll('a'), (a) => [
      a.textContent.trim(),
      a.getAttribute('href'),
    ]);

    expect(links.slice(1)).toEqual([
      ['LinkedIn', LINKEDIN_URL],
      ['GitHub', 'https://github.com/modular-forge'],
    ]);
    expect(LINKEDIN_URL).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
  });

  it('shows the forge scene above the copyright and the links', async () => {
    const footer = (await render()).querySelector('footer')!;
    const scene = footer.querySelector('app-forge-scene');
    const copyright = [...footer.querySelectorAll('span')].find((span) =>
      span.textContent.includes('modular-forge'),
    );

    expect(scene).not.toBeNull();
    expect(copyright).toBeDefined();
    expect(
      scene!.compareDocumentPosition(copyright!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      scene!.compareDocumentPosition(footer.querySelector('a.email')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('is the content-info landmark', async () => {
    expect((await render()).querySelector('footer')).not.toBeNull();
  });
});
