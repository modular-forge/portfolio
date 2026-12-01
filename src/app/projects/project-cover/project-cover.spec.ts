import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProjectCover as Cover } from '../project';
import { ProjectCover } from './project-cover';

async function render(cover: Cover): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(ProjectCover);
  fixture.componentRef.setInput('cover', cover);
  fixture.componentRef.setInput('name', 'ci-web');
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectCover', () => {
  it('draws a typographic cover with the name and the detail, hidden from assistive technology', async () => {
    const cover = await render({ detail: 'uses: modular-forge/ci-web' });

    expect(cover.querySelector('img')).toBeNull();
    const art = cover.querySelector('.typographic')!;
    expect(art.getAttribute('aria-hidden')).toBe('true');
    expect(art.querySelector('.name')?.textContent.trim()).toBe('ci-web');
    expect(art.querySelector('.detail')?.textContent.trim()).toBe('uses: modular-forge/ci-web');
  });

  it('shows a screenshot with its size and its description in the build language', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'es' }] });
    const cover = await render({
      image: 'projects/ci-web.webp',
      alt: { en: 'A workflow run', es: 'Una ejecución del workflow' },
      width: 1280,
      height: 800,
    });

    const img = cover.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('projects/ci-web.webp');
    expect(img.getAttribute('alt')).toBe('Una ejecución del workflow');
    expect(img.getAttribute('width')).toBe('1280');
    expect(img.getAttribute('height')).toBe('800');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(cover.querySelector('.typographic')).toBeNull();
  });
});
