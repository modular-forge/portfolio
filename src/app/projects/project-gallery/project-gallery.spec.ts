import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectMedia } from '../project';
import { ProjectGallery } from './project-gallery';

const SCREENSHOTS: ProjectMedia['screenshots'] = [
  {
    image: 'projects/demo/01-home.webp',
    alt: { en: 'The home view', es: 'La vista de inicio' },
    width: 1920,
    height: 1200,
  },
  {
    image: 'projects/demo/02-board.webp',
    alt: { en: 'The board', es: 'El tablero' },
    width: 1920,
    height: 1200,
  },
  {
    image: 'projects/demo/03-panel.webp',
    alt: { en: 'The detail panel', es: 'El panel de detalle' },
    width: 1920,
    height: 1200,
  },
];

const WITH_VIDEO: ProjectMedia = {
  video: {
    url: 'https://youtu.be/demo',
    thumbnail: {
      image: 'projects/demo/video.webp',
      alt: { en: 'Play the demo video on YouTube (1:17)', es: 'Ver el vídeo en YouTube (1:17)' },
      width: 1280,
      height: 720,
    },
  },
  screenshots: SCREENSHOTS,
};

async function render(
  gallery: ProjectMedia,
  locale = 'en',
): Promise<{ fixture: ComponentFixture<ProjectGallery>; host: HTMLElement }> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const fixture = TestBed.createComponent(ProjectGallery);
  fixture.componentRef.setInput('gallery', gallery);
  fixture.componentRef.setInput('name', 'demo');
  await fixture.whenStable();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

const thumbs = (host: HTMLElement): HTMLButtonElement[] => [
  ...host.querySelectorAll<HTMLButtonElement>('.strip button'),
];
const names = (host: HTMLElement): (string | null)[] =>
  thumbs(host).map((button) => button.querySelector('img')!.getAttribute('alt'));
const viewer = (host: HTMLElement): HTMLElement => host.querySelector('.viewer')!;

describe('ProjectGallery', () => {
  it('lists the video first, then the screenshots, in a strip named for what it holds', async () => {
    const { host } = await render(WITH_VIDEO);

    expect(host.querySelector('.strip')?.getAttribute('aria-label')).toBe('Screenshots and video');
    expect(names(host)).toEqual(['Video: demo', 'The home view', 'The board', 'The detail panel']);
    for (const button of thumbs(host)) expect(button.getAttribute('type')).toBe('button');
  });

  it('starts on the video, marked as the current item', async () => {
    const { host } = await render(WITH_VIDEO);

    expect(thumbs(host).map((button) => button.getAttribute('aria-current'))).toEqual([
      'true',
      null,
      null,
      null,
    ]);
    expect(viewer(host).querySelector('a')).not.toBeNull();
  });

  it('shows the video as a link to YouTube that opens in a new tab, with a decorative play icon', async () => {
    const { host } = await render(WITH_VIDEO, 'es');

    const link = viewer(host).querySelector('a')!;
    expect(link.getAttribute('href')).toBe('https://youtu.be/demo');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('aria-describedby')).toBe('new-tab-note');
    const img = link.querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('Ver el vídeo en YouTube (1:17)');
    expect(img.getAttribute('src')).toBe('projects/demo/video.webp');
    expect(img.getAttribute('srcset')).toBe(
      'projects/demo/video-960.webp 960w, projects/demo/video.webp 1280w',
    );
    expect(img.getAttribute('width')).toBe('1280');
    expect(img.getAttribute('height')).toBe('720');
    expect(img.getAttribute('fetchpriority')).toBe('high');
    expect(img.getAttribute('loading')).toBeNull();
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows the chosen screenshot and keeps focus on its thumbnail', async () => {
    const { fixture, host } = await render(WITH_VIDEO);

    const third = thumbs(host)[2];
    third.focus();
    third.click();
    await fixture.whenStable();

    expect(thumbs(host).map((button) => button.getAttribute('aria-current'))).toEqual([
      null,
      null,
      'true',
      null,
    ]);
    expect(document.activeElement).toBe(third);
    expect(viewer(host).querySelector('a')).toBeNull();
    const img = viewer(host).querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('The board');
    expect(img.getAttribute('src')).toBe('projects/demo/02-board.webp');
    expect(img.getAttribute('srcset')).toBe(
      'projects/demo/02-board-960.webp 960w, projects/demo/02-board.webp 1920w',
    );
    expect(img.getAttribute('sizes')).toBeTruthy();
    expect(img.getAttribute('width')).toBe('1920');
    expect(img.getAttribute('height')).toBe('1200');
  });

  it('loads the small width of every thumbnail lazily, with its size reserved', async () => {
    const { host } = await render(WITH_VIDEO);

    const imgs = thumbs(host).map((button) => button.querySelector('img')!);
    expect(imgs.map((img) => img.getAttribute('src'))).toEqual([
      'projects/demo/video-320.webp',
      'projects/demo/01-home-320.webp',
      'projects/demo/02-board-320.webp',
      'projects/demo/03-panel-320.webp',
    ]);
    for (const img of imgs) {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('width')).toBe('320');
    }
    expect(imgs.map((img) => img.getAttribute('height'))).toEqual(['180', '200', '200', '200']);
  });

  it('describes the screenshots in the build language', async () => {
    const { host } = await render(WITH_VIDEO, 'es');

    expect(names(host).slice(1)).toEqual([
      'La vista de inicio',
      'El tablero',
      'El panel de detalle',
    ]);
  });

  it('goes back to the first item when it shows another gallery', async () => {
    const { fixture, host } = await render(WITH_VIDEO);
    thumbs(host)[3].click();
    await fixture.whenStable();

    fixture.componentRef.setInput('gallery', { screenshots: SCREENSHOTS.slice(1) });
    await fixture.whenStable();

    expect(thumbs(host)[0].getAttribute('aria-current')).toBe('true');
    expect(viewer(host).querySelector('img')?.getAttribute('alt')).toBe('The board');
  });

  it('starts on the first screenshot when there is no video', async () => {
    const { host } = await render({ screenshots: SCREENSHOTS });

    expect(names(host)).toEqual(['The home view', 'The board', 'The detail panel']);
    expect(thumbs(host)[0].getAttribute('aria-current')).toBe('true');
    expect(viewer(host).querySelector('a')).toBeNull();
    expect(viewer(host).querySelector('img')?.getAttribute('alt')).toBe('The home view');
  });
});
