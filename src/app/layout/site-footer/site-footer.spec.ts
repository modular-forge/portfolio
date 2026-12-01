import { TestBed } from '@angular/core/testing';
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
    const link = (await render()).querySelector('a');
    expect(link?.textContent.trim()).toBe('contacto@modular-forge.dev');
    expect(link?.getAttribute('href')).toBe(
      'mailto:contacto@modular-forge.dev?subject=Contact%20from%20modular-forge.dev',
    );
  });

  it('is the content-info landmark', async () => {
    expect((await render()).querySelector('footer')).not.toBeNull();
  });
});
