import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';

async function render(): Promise<HTMLElement> {
  return (await mount()).host;
}

async function mount(): Promise<{ host: HTMLElement; settle: () => Promise<void> }> {
  TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
  const fixture = TestBed.createComponent(SiteHeader);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, settle: () => fixture.whenStable() };
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function scrollTo(y: number): void {
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y);
  window.dispatchEvent(new Event('scroll'));
}

describe('SiteHeader', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it('shows the section navigation, then the language switcher', async () => {
    const controls = [...(await render()).querySelectorAll('.controls > *')];
    expect(controls.map((control) => control.tagName.toLowerCase())).toEqual([
      'app-section-nav',
      'app-language-switcher',
    ]);
  });

  it('keeps the theme and motion toggles in the banner, inside the section navigation', async () => {
    const header = (await render()).querySelector('header')!;
    expect(header.querySelector('nav[aria-label="Sections"] app-theme-toggle')).not.toBeNull();
    expect(header.querySelector('nav[aria-label="Sections"] app-motion-toggle')).not.toBeNull();
  });

  it('links only to the sections that exist on the home page', async () => {
    const links = [...(await render()).querySelectorAll('a')]
      .map((a) => a.getAttribute('href'))
      .filter((href) => href?.includes('#'));
    expect(links).toEqual(['/#experience', '/#education', '/#projects', '/#contact']);
  });

  describe('while the page scrolls', () => {
    it('looks as in the page at the top', async () => {
      const { host } = await mount();

      expect(host.classList.contains('scrolled')).toBe(false);
    });

    it('turns into the scrolled bar once the page has scrolled, and back at the top', async () => {
      const { host, settle } = await mount();

      scrollTo(120);
      await settle();
      expect(host.classList.contains('scrolled')).toBe(true);

      scrollTo(0);
      await settle();
      expect(host.classList.contains('scrolled')).toBe(false);
    });

    it('starts as the scrolled bar when the page opens scrolled', async () => {
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(600);
      const { host } = await mount();

      expect(host.classList.contains('scrolled')).toBe(true);
    });

    describe('over a dark backdrop, such as the home page intro', () => {
      let backdrop: HTMLElement;

      beforeEach(() => {
        backdrop = document.createElement('div');
        backdrop.setAttribute('data-dark-backdrop', '');
        document.body.append(backdrop);
      });

      afterEach(() => {
        backdrop.remove();
      });

      async function mountAt(
        top: number,
      ): Promise<{ host: HTMLElement; settle: () => Promise<void> }> {
        const mounted = await mount();
        vi.spyOn(mounted.host, 'getBoundingClientRect').mockReturnValue(
          new DOMRect(0, 0, 1000, 88),
        );
        placeBackdrop(top);
        return mounted;
      }

      function placeBackdrop(top: number): void {
        vi.spyOn(backdrop, 'getBoundingClientRect').mockReturnValue(
          new DOMRect(0, top, 1000, 2000),
        );
      }

      it('turns dark while the backdrop is under the bar', async () => {
        const { host, settle } = await mountAt(-400);

        scrollTo(500);
        await settle();

        expect(host.classList.contains('on-dark')).toBe(true);
      });

      it('turns back once the backdrop has scrolled past the bar', async () => {
        const { host, settle } = await mountAt(-400);
        scrollTo(500);
        await settle();

        placeBackdrop(-1990);
        scrollTo(2090);
        await settle();

        expect(host.classList.contains('scrolled')).toBe(true);
        expect(host.classList.contains('on-dark')).toBe(false);
      });

      it('follows the backdrop when the window is resized without scrolling', async () => {
        const { host, settle } = await mountAt(-400);
        scrollTo(500);
        await settle();

        placeBackdrop(-1990);
        window.dispatchEvent(new Event('resize'));
        await settle();

        expect(host.classList.contains('on-dark')).toBe(false);
      });

      it('follows the backdrop after a navigation that keeps the scroll position', async () => {
        const { host, settle } = await mountAt(-1990);
        scrollTo(500);
        await settle();
        expect(host.classList.contains('on-dark')).toBe(false);

        placeBackdrop(-400);
        await TestBed.inject(Router).navigateByUrl('/elsewhere');
        await nextFrame();
        await settle();

        expect(host.classList.contains('on-dark')).toBe(true);
      });

      it('stays as in the page at the top, where the backdrop starts below the header', async () => {
        const { host, settle } = await mountAt(88);

        scrollTo(0);
        await settle();

        expect(host.classList.contains('on-dark')).toBe(false);
      });
    });

    it('stops following the scroll once destroyed', async () => {
      const remove = vi.spyOn(window, 'removeEventListener');
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const fixture = TestBed.createComponent(SiteHeader);
      await fixture.whenStable();

      fixture.destroy();

      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    });
  });

  it('lands section links below the header: their offset is its height plus 0.75rem', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const setOffset = vi.spyOn(TestBed.inject(ViewportScroller), 'setOffset');
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 1000, 88));

    const offset = setOffset.mock.calls.at(-1)?.[0];
    if (typeof offset !== 'function') throw new Error('the offset is not read at each jump');

    expect(offset()).toEqual([0, 100]);
  });
});
