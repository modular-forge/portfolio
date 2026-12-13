import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Entry } from '../entry';
import { ENTRIES } from '../projects.data';
import { ProjectsCarousel } from './projects-carousel';

/** An entry's card heading in English: a project's name or an article's title. */
function heading(entry: Entry): string {
  return entry.type === 'project' ? entry.name : entry.title.en;
}

interface Rendered {
  fixture: ComponentFixture<ProjectsCarousel>;
  element: HTMLElement;
}

async function render(): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ProjectsCarousel);
  fixture.componentRef.setInput('entries', ENTRIES);
  await fixture.whenStable();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

describe('ProjectsCarousel', () => {
  it('is a group announced as a carousel of projects, not another landmark', async () => {
    const { element } = await render();
    const carousel = element.querySelector('[aria-roledescription="carousel"]');

    expect(carousel?.getAttribute('role')).toBe('group');
    expect(carousel?.getAttribute('aria-label')).toBe('Projects');
    expect(element.querySelector('[role="region"], section')).toBeNull();
  });

  it('has a named list that keyboard users can focus to scroll', async () => {
    const track = (await render()).element.querySelector('ul');

    expect(track?.getAttribute('role')).toBe('list');
    expect(track?.getAttribute('tabindex')).toBe('0');
    expect(track?.getAttribute('aria-label')).toBe('Project cards');
  });

  it('shows one slide per entry, in order, labelled with its position', async () => {
    const slides = Array.from((await render()).element.querySelector('ul')?.children ?? []);

    expect(slides.map((slide) => slide.querySelector('h3')?.textContent.trim())).toEqual(
      ENTRIES.map(heading),
    );
    expect(slides.map((slide) => slide.getAttribute('aria-roledescription'))).toEqual(
      ENTRIES.map(() => 'slide'),
    );
    expect(slides.map((slide) => slide.getAttribute('aria-label'))).toEqual(
      ENTRIES.map((_, index) => `${index + 1} of ${ENTRIES.length}`),
    );
  });

  it('shows a project card for a project and an article card for an article', async () => {
    const slides = Array.from((await render()).element.querySelector('ul')?.children ?? []);

    expect(slides.map((slide) => slide.firstElementChild?.localName)).toEqual(
      ENTRIES.map(({ type }) => `app-${type}-card`),
    );
  });

  it('offers previous and next buttons named for what they do, before the track', async () => {
    const { element } = await render();
    const buttons = Array.from(element.querySelectorAll('button'));

    // The arrow is a decorative icon (aria-hidden SVG); the name is the hidden text.
    expect(
      buttons.map((button) => button.querySelector('.visually-hidden')?.textContent.trim()),
    ).toEqual(['Previous projects', 'Next projects']);
    expect(
      buttons.map((button) =>
        button.querySelector('svg[aria-hidden="true"]')?.getAttribute('data-icon'),
      ),
    ).toEqual(['arrow-left', 'arrow-right']);
    expect(buttons.every((button) => button.type === 'button')).toBe(true);
    const track = element.querySelector('ul');
    expect(track).not.toBeNull();
    expect(
      buttons.every(
        (button) =>
          !!track && button.compareDocumentPosition(track) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });

  it('has a polite status that says nothing on load', async () => {
    const status = (await render()).element.querySelector('[role="status"]');

    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent.trim()).toBe('');
  });
});

/**
 * jsdom has no layout: these specs give the track and its slides a geometry of their own. Every
 * slide is `SLIDE` px wide with its start at `index * SLIDE`, so the entries end at `ENTRIES.length * SLIDE`.
 */
describe('ProjectsCarousel behaviour', () => {
  const SLIDE = 300;
  /** Where the row ends while one card fits: the last card's start. */
  const LAST = (ENTRIES.length - 1) * SLIDE;
  const geometry = { scrollLeft: 0, clientWidth: SLIDE };
  const scrollTo = vi.fn<(options: ScrollToOptions) => void>();
  const restorers: (() => void)[] = [];
  let resize: (() => void) | undefined;
  let observed: Element[] = [];

  function define(target: object, name: string, descriptor: PropertyDescriptor): void {
    const original = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, { configurable: true, ...descriptor });
    restorers.push(() => {
      if (original) Object.defineProperty(target, name, original);
      else Reflect.deleteProperty(target, name);
    });
  }

  /** Removes a property for one spec, as in a browser that lacks it. */
  function hide(target: object, name: string): void {
    let owner: object | null = target;
    while (owner && !Object.prototype.hasOwnProperty.call(owner, name)) {
      owner = Object.getPrototypeOf(owner) as object | null;
    }
    if (!owner) return;
    define(owner, name, { value: undefined });
    Reflect.deleteProperty(owner, name);
  }

  function reducedMotion(matches: boolean): void {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({ matches: matches && query.includes('reduce') })),
    );
  }

  beforeEach(() => {
    geometry.scrollLeft = 0;
    geometry.clientWidth = SLIDE;
    scrollTo.mockClear();
    resize = undefined;
    observed = [];
    define(HTMLUListElement.prototype, 'scrollLeft', {
      get: () => geometry.scrollLeft,
      set: (value: number) => (geometry.scrollLeft = value),
    });
    define(HTMLUListElement.prototype, 'clientWidth', { get: () => geometry.clientWidth });
    define(HTMLUListElement.prototype, 'scrollWidth', {
      get(this: HTMLUListElement) {
        return Math.max(this.children.length * SLIDE, geometry.clientWidth);
      },
    });
    define(HTMLUListElement.prototype, 'scrollTo', { value: scrollTo });
    define(HTMLLIElement.prototype, 'offsetLeft', {
      get(this: HTMLLIElement) {
        return Array.prototype.indexOf.call(this.parentElement?.children ?? [], this) * SLIDE;
      },
    });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe(target: Element): void {
          observed.push(target);
        }
        disconnect(): void {
          resize = undefined;
        }
      },
    );
    reducedMotion(false);
  });

  afterEach(() => {
    restorers
      .splice(0)
      .reverse()
      .forEach((restore) => restore());
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function parts(element: HTMLElement) {
    const [previous, next] = Array.from(element.querySelectorAll('button'));
    const track = element.querySelector('ul');
    const status = element.querySelector('[role="status"]');
    if (!previous || !next || !track || !status) throw new Error('carousel markup is missing');
    return { previous, next, track, status };
  }

  /** The row comes to rest at `left`, as the browser reports after a scroll. */
  async function settleAt(rendered: Rendered, left: number): Promise<void> {
    geometry.scrollLeft = left;
    parts(rendered.element).track.dispatchEvent(new Event('scrollend'));
    await rendered.fixture.whenStable();
  }

  it('hides both buttons while every card fits', async () => {
    geometry.clientWidth = ENTRIES.length * SLIDE;
    const { previous, next } = parts((await render()).element);

    expect(previous.hidden).toBe(true);
    expect(next.hidden).toBe(true);
  });

  it('shows the buttons when the row overflows, with "Previous" disabled at the start', async () => {
    const { previous, next } = parts((await render()).element);

    expect(previous.hidden).toBe(false);
    expect(next.hidden).toBe(false);
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);
  });

  it('shows the buttons once the row becomes too narrow for every card', async () => {
    geometry.clientWidth = ENTRIES.length * SLIDE;
    const rendered = await render();
    const { next } = parts(rendered.element);

    geometry.clientWidth = SLIDE;
    resize?.();
    await rendered.fixture.whenStable();

    expect(next.hidden).toBe(false);
  });

  it('disables "Next" at the end of the row', async () => {
    const rendered = await render();
    const { previous, next } = parts(rendered.element);

    await settleAt(rendered, LAST);

    expect(next.disabled).toBe(true);
    expect(previous.disabled).toBe(false);
  });

  it('scrolls the track, not the page, to the next card', async () => {
    const { next } = parts((await render()).element);

    next.click();

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: SLIDE, behavior: 'smooth' });
  });

  it('scrolls back to the previous card', async () => {
    const rendered = await render();
    await settleAt(rendered, 2 * SLIDE);

    parts(rendered.element).previous.click();

    expect(scrollTo).toHaveBeenLastCalledWith({ left: SLIDE, behavior: 'smooth' });
  });

  it('builds rapid clicks on the card already being scrolled to', async () => {
    const { next } = parts((await render()).element);

    next.click();
    next.click();

    expect(scrollTo.mock.calls.map(([options]) => options.left)).toEqual([SLIDE, 2 * SLIDE]);
  });

  it('jumps without animation when the visitor asks for reduced motion', async () => {
    reducedMotion(true);
    const { next } = parts((await render()).element);

    next.click();

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ left: SLIDE, behavior: 'auto' });
  });

  it('moves focus to "Previous" when the focused "Next" reaches the end', async () => {
    const rendered = await render();
    const { previous, next } = parts(rendered.element);
    await settleAt(rendered, LAST - SLIDE);
    next.focus();

    next.click();
    await settleAt(rendered, LAST);

    expect(document.activeElement).toBe(previous);
  });

  it('moves focus to "Next" when the focused "Previous" reaches the start', async () => {
    const rendered = await render();
    const { previous, next } = parts(rendered.element);
    await settleAt(rendered, SLIDE);
    previous.focus();

    previous.click();
    await settleAt(rendered, 0);

    expect(document.activeElement).toBe(next);
  });

  it('announces the card the row comes to rest on', async () => {
    const rendered = await render();
    const { status } = parts(rendered.element);

    await settleAt(rendered, SLIDE);
    expect(status.textContent.trim()).toBe(`Project 2 of ${ENTRIES.length}`);

    await settleAt(rendered, 0);
    expect(status.textContent.trim()).toBe(`Project 1 of ${ENTRIES.length}`);
  });

  it('names the type of the card it rests on: the article, then a project', async () => {
    const rendered = await render();
    const { status } = parts(rendered.element);

    await settleAt(rendered, LAST - SLIDE);
    expect(status.textContent.trim()).toBe('Article 4 of 5');

    await settleAt(rendered, LAST);
    expect(status.textContent.trim()).toBe(`Project ${ENTRIES.length} of ${ENTRIES.length}`);
  });

  it('does not announce a change of size', async () => {
    const rendered = await render();

    resize?.();
    await rendered.fixture.whenStable();

    expect(parts(rendered.element).status.textContent.trim()).toBe('');
  });

  it('settles on a quiet scroll where the browser has no scrollend event', async () => {
    hide(window, 'onscrollend');
    const rendered = await render();
    const { track, status } = parts(rendered.element);
    vi.useFakeTimers();

    geometry.scrollLeft = SLIDE;
    track.dispatchEvent(new Event('scroll'));
    track.dispatchEvent(new Event('scroll'));
    vi.runOnlyPendingTimers();
    // Angular schedules its render on a timer too, which is fake here.
    await vi.runAllTimersAsync();
    vi.useRealTimers();
    await rendered.fixture.whenStable();

    expect(status.textContent.trim()).toBe(`Project 2 of ${ENTRIES.length}`);
  });

  it('stops listening and observing when it is destroyed', async () => {
    const rendered = await render();
    const removed = vi.spyOn(parts(rendered.element).track, 'removeEventListener');

    rendered.fixture.destroy();

    expect(removed).toHaveBeenCalledWith('scrollend', expect.any(Function));
    expect(resize).toBeUndefined();
  });

  it('observes the cards as well as the row, whose size changes the overflow', async () => {
    const { track } = parts((await render()).element);

    expect(observed).toEqual([track, ...Array.from(track.children)]);
  });

  it('starts a click after the row settles from where the row is', async () => {
    const rendered = await render();
    const { next } = parts(rendered.element);

    next.click();
    await settleAt(rendered, 0);
    next.click();

    expect(scrollTo.mock.calls.map(([options]) => options.left)).toEqual([SLIDE, SLIDE]);
  });

  it('keeps focus in the carousel when the buttons disappear', async () => {
    const rendered = await render();
    const { next, track } = parts(rendered.element);
    next.focus();

    geometry.clientWidth = ENTRIES.length * SLIDE;
    resize?.();
    await rendered.fixture.whenStable();

    expect(next.hidden).toBe(true);
    expect(document.activeElement).toBe(track);
  });

  describe('in a row wider than one card', () => {
    // 1.5 cards fit: the row scrolls at most to 1050 px, before the last card's start (1200 px).
    const WIDTH = 1.5 * SLIDE;
    const END = ENTRIES.length * SLIDE - WIDTH;

    beforeEach(() => {
      geometry.clientWidth = WIDTH;
    });

    it('goes no further than the end of the row', async () => {
      const rendered = await render();
      const { next } = parts(rendered.element);
      await settleAt(rendered, (ENTRIES.length - 2) * SLIDE);

      next.click();
      next.click();

      expect(scrollTo.mock.calls.map(([options]) => options.left)).toEqual([END]);
    });

    it('announces the last entry, a project, at the end, where every last card is visible', async () => {
      const rendered = await render();
      const { next, status } = parts(rendered.element);

      await settleAt(rendered, END);

      expect(next.disabled).toBe(true);
      expect(status.textContent.trim()).toBe(`Project ${ENTRIES.length} of ${ENTRIES.length}`);
    });

    it('goes back from the end to the card before the ones in view', async () => {
      const rendered = await render();
      await settleAt(rendered, END);

      parts(rendered.element).previous.click();

      expect(scrollTo).toHaveBeenLastCalledWith({
        left: (ENTRIES.length - 2) * SLIDE,
        behavior: 'smooth',
      });
    });
  });
});
