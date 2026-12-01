import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(SiteHeader);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('SiteHeader', () => {
  it('is the banner landmark', async () => {
    expect((await render()).querySelector('header')).not.toBeNull();
  });

  it('links the brand to the home page', async () => {
    const brand = (await render()).querySelector('a.brand');
    expect(brand?.getAttribute('href')).toBe('/');
    expect(brand?.textContent.replace(/\s/g, '')).toBe('modular·forge');
  });

  it('shows the language switcher', async () => {
    const header = await render();
    expect(header.querySelector('nav[aria-label="Language"]')).not.toBeNull();
  });

  it('shows the theme toggle after the language switcher', async () => {
    const controls = [...(await render()).querySelectorAll('.controls > *')];
    expect(controls.map((control) => control.tagName.toLowerCase())).toEqual([
      'app-language-switcher',
      'app-theme-toggle',
    ]);
  });

  it('links to no section while none exists', async () => {
    const links = [...(await render()).querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links.some((href) => href?.includes('#'))).toBe(false);
  });
});
