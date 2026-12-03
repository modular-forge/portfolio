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
    url: 'https://youtu.be/Demo_vid-01',
    thumbnail: {
      image: 'projects/demo/video.webp',
      alt: { en: 'Play the demo video (1:17)', es: 'Reproducir el vídeo (1:17)' },
      width: 1280,
      height: 720,
    },
  },
  screenshots: SCREENSHOTS,
};

/** The same gallery with another video address. */
const withVideoUrl = (url: string): ProjectMedia => ({
  ...WITH_VIDEO,
  video: { ...WITH_VIDEO.video!, url: url as `https://youtu.be/${string}` },
});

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
const play = (host: HTMLElement): HTMLButtonElement | null =>
  viewer(host).querySelector<HTMLButtonElement>('button.play-video');
const watch = (host: HTMLElement): HTMLAnchorElement | null =>
  host.querySelector<HTMLAnchorElement>('a.watch');
const arrow = (host: HTMLElement, which: 'previous' | 'next'): HTMLButtonElement =>
  host.querySelector<HTMLButtonElement>(`button.arrow.${which}`)!;
const currentIndex = (host: HTMLElement): number =>
  thumbs(host).findIndex((button) => button.getAttribute('aria-current') === 'true');

/** Answers `prefers-reduced-motion: reduce` with `reduce`; every other query is false. */
function reducedMotion(reduce: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce && query.includes('reduce') })),
  );
}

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
    expect(play(host)).not.toBeNull();
  });

  it('shows the video as a play button named by its description, with a decorative play icon', async () => {
    const { host } = await render(WITH_VIDEO, 'es');

    const button = play(host)!;
    expect(button.getAttribute('type')).toBe('button');
    const img = button.querySelector('img')!;
    expect(img.getAttribute('alt')).toBe('Reproducir el vídeo (1:17)');
    expect(img.getAttribute('src')).toBe('projects/demo/video.webp');
    expect(img.getAttribute('srcset')).toBe(
      'projects/demo/video-960.webp 960w, projects/demo/video.webp 1280w',
    );
    expect(img.getAttribute('width')).toBe('1280');
    expect(img.getAttribute('height')).toBe('720');
    expect(img.getAttribute('fetchpriority')).toBe('high');
    expect(img.getAttribute('loading')).toBeNull();
    expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('iframe')).toBeNull();
  });

  it('plays the video in the page from youtube-nocookie.com and moves focus to the player', async () => {
    const { fixture, host } = await render(WITH_VIDEO);

    play(host)!.click();
    await fixture.whenStable();

    const player = viewer(host).querySelector('iframe')!;
    expect(player.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/Demo_vid-01?autoplay=1&rel=0',
    );
    expect(player.getAttribute('title')).toBe('Video player: demo');
    expect(player.getAttribute('allow')).toBe(
      'autoplay; encrypted-media; picture-in-picture; fullscreen',
    );
    expect(player.hasAttribute('allowfullscreen')).toBe(false); // `allow` already grants it
    expect(player.getAttribute('referrerpolicy')).toBe('strict-origin-when-cross-origin');
    expect(play(host)).toBeNull();
    expect(document.activeElement).toBe(player);
  });

  it('removes the player when the visitor picks another item', async () => {
    const { fixture, host } = await render(WITH_VIDEO);
    play(host)!.click();
    await fixture.whenStable();

    thumbs(host)[1].click();
    await fixture.whenStable();
    thumbs(host)[0].click();
    await fixture.whenStable();

    expect(host.querySelector('iframe')).toBeNull();
    expect(play(host)).not.toBeNull();
  });

  it.each([
    'https://youtu.be/demo"><x',
    'https://youtu.be/Demo_vid-0',
    'https://youtu.be/Demo_vid-012',
    'https://youtu.be/Demo_vid-01\n',
    'https://youtu.be/Demo_vid-01?t=10',
    'https://example.com/Demo_vid-01',
  ])('never embeds a video at %j, and links to it instead', async (url) => {
    const { host } = await render(withVideoUrl(url));

    expect(play(host)).toBeNull();
    const link = viewer(host).querySelector('a')!;
    expect(link.getAttribute('href')).toBe(url);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(host.querySelector('iframe')).toBeNull();
  });

  it('removes the player when it shows another gallery while the video plays', async () => {
    const { fixture, host } = await render(WITH_VIDEO);
    play(host)!.click();
    await fixture.whenStable();

    fixture.componentRef.setInput('gallery', withVideoUrl('https://youtu.be/Other_vid02'));
    await fixture.whenStable();

    expect(host.querySelector('iframe')).toBeNull();
    expect(play(host)).not.toBeNull();
  });

  it('offers to watch the video on YouTube in a new tab while it is the current item', async () => {
    const { fixture, host } = await render(WITH_VIDEO);

    const link = watch(host)!;
    expect(link.getAttribute('href')).toBe('https://youtu.be/Demo_vid-01');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('aria-describedby')).toBe('new-tab-note');
    expect(link.textContent.trim()).toBe('Watch on YouTube');

    thumbs(host)[1].click();
    await fixture.whenStable();
    expect(watch(host)).toBeNull();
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

  describe('arrows', () => {
    it('are buttons named for where they go', async () => {
      const { host } = await render(WITH_VIDEO);

      expect(arrow(host, 'previous').getAttribute('type')).toBe('button');
      expect(arrow(host, 'previous').textContent.trim()).toBe('Previous item');
      expect(arrow(host, 'next').textContent.trim()).toBe('Next item');
      for (const which of ['previous', 'next'] as const) {
        expect(arrow(host, which).querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('show the next item and mark it as current', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      arrow(host, 'next').click();
      await fixture.whenStable();

      expect(currentIndex(host)).toBe(1);
      expect(viewer(host).querySelector('img')?.getAttribute('alt')).toBe('The home view');
    });

    it('loop from the last item to the first and from the first to the last', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      arrow(host, 'previous').click();
      await fixture.whenStable();
      expect(currentIndex(host)).toBe(3);

      arrow(host, 'next').click();
      await fixture.whenStable();
      expect(currentIndex(host)).toBe(0);
      expect(play(host)).not.toBeNull();
    });
  });

  describe('automatic change', () => {
    beforeEach(() => {
      // Only the gallery's interval is fake: Angular schedules its renders on real timers.
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
      reducedMotion(false);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    async function wait(fixture: ComponentFixture<ProjectGallery>, ms: number): Promise<void> {
      await vi.advanceTimersByTimeAsync(ms);
      await fixture.whenStable();
    }

    it('shows the next item every 4 seconds, looping', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      await wait(fixture, 3999);
      expect(currentIndex(host)).toBe(0);
      await wait(fixture, 1);
      expect(currentIndex(host)).toBe(1);
      await wait(fixture, 4000 * 3);
      expect(currentIndex(host)).toBe(0);
    });

    it('waits while the pointer is over the gallery', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      host.dispatchEvent(new Event('pointerenter'));
      await wait(fixture, 8000);
      expect(currentIndex(host)).toBe(0);

      host.dispatchEvent(new Event('pointerleave'));
      await wait(fixture, 4000);
      expect(currentIndex(host)).toBe(1);
    });

    it('waits while keyboard focus is inside the gallery', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      thumbs(host)[1].dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await wait(fixture, 8000);
      expect(currentIndex(host)).toBe(0);

      thumbs(host)[1].dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: thumbs(host)[2] }),
      );
      await wait(fixture, 8000);
      expect(currentIndex(host)).toBe(0);

      thumbs(host)[2].dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
      );
      await wait(fixture, 4000);
      expect(currentIndex(host)).toBe(1);
    });

    it('stops for good when the visitor picks a thumbnail', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      thumbs(host)[2].click();
      await wait(fixture, 12000);

      expect(currentIndex(host)).toBe(2);
    });

    it('stops for good when the visitor uses an arrow', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      arrow(host, 'next').click();
      await wait(fixture, 12000);

      expect(currentIndex(host)).toBe(1);
    });

    it('stops for good when the visitor plays the video', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      play(host)!.click();
      await wait(fixture, 12000);

      expect(currentIndex(host)).toBe(0);
      expect(host.querySelector('iframe')).not.toBeNull();
    });

    it('has no pause button: the only buttons are the play control, the arrows and the strip', async () => {
      const { host } = await render(WITH_VIDEO);

      expect(host.querySelectorAll('button')).toHaveLength(1 + 2 + thumbs(host).length);
    });

    it('never starts when the visitor asks for reduced motion', async () => {
      reducedMotion(true);
      const { fixture, host } = await render(WITH_VIDEO);

      await wait(fixture, 12000);

      expect(currentIndex(host)).toBe(0);
    });

    it('clears its timer when the gallery goes away', async () => {
      const { fixture } = await render(WITH_VIDEO);
      expect(vi.getTimerCount()).toBeGreaterThan(0);

      fixture.destroy();

      expect(vi.getTimerCount()).toBe(0);
    });

    it('stops its timer once the visitor picks an item', async () => {
      const { fixture, host } = await render(WITH_VIDEO);

      thumbs(host)[1].click();
      await fixture.whenStable();

      expect(vi.getTimerCount()).toBe(0);
    });

    it('never starts with a single item', async () => {
      const { fixture, host } = await render({ screenshots: SCREENSHOTS.slice(0, 1) });

      await wait(fixture, 12000);

      expect(vi.getTimerCount()).toBe(0);
      expect(currentIndex(host)).toBe(0);
    });
  });
});
