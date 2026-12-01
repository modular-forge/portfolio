import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProjectLinks } from '../project';
import { StoreBadges } from './store-badges';

const BOTH_STORES: ProjectLinks = {
  android: 'https://play.google.com/store/apps/details?id=dev.example.app',
  ios: 'https://apps.apple.com/app/id123456789',
  code: 'https://github.com/example/app',
};

async function render(links: ProjectLinks): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(StoreBadges);
  fixture.componentRef.setInput('links', links);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function badges(
  element: HTMLElement,
): { href: string | null; src: string | null; alt: string | null }[] {
  return Array.from(element.querySelectorAll('a'), (link) => ({
    href: link.getAttribute('href'),
    src: link.querySelector('img')?.getAttribute('src') ?? null,
    alt: link.querySelector('img')?.getAttribute('alt') ?? null,
  }));
}

describe('StoreBadges', () => {
  it('links each store with its official badge, Google Play first', async () => {
    expect(badges(await render(BOTH_STORES))).toEqual([
      {
        href: BOTH_STORES.android!,
        src: 'badges/google-play-en.png',
        alt: 'Get it on Google Play',
      },
      { href: BOTH_STORES.ios!, src: 'badges/app-store-en.svg', alt: 'Download on the App Store' },
    ]);
  });

  // Unit tests run without translations, so the Spanish alt text is checked in the build output.
  it('uses the Spanish badge files in the Spanish build', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'es' }] });

    expect(badges(await render(BOTH_STORES)).map(({ src }) => src)).toEqual([
      'badges/google-play-es.png',
      'badges/app-store-es.svg',
    ]);
  });

  it('shows only the stores the project is in', async () => {
    const element = await render({ ios: 'https://apps.apple.com/app/id123456789' });

    expect(badges(element).map(({ src }) => src)).toEqual(['badges/app-store-en.svg']);
  });

  it('renders nothing without store links', async () => {
    const element = await render({ code: 'https://github.com/modular-forge/ci-web' });

    expect(element.querySelector('ul')).toBeNull();
    expect(element.querySelector('img')).toBeNull();
  });

  it('reserves each badge size', async () => {
    const images = (await render(BOTH_STORES)).querySelectorAll('img');

    for (const image of Array.from(images)) {
      expect(Number(image.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(image.getAttribute('height'))).toBeGreaterThan(0);
    }
  });
});
