/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ForgeIntro } from './forge-intro';
import { FORGE_INTRO_FRAMES } from './forge-intro.frames';

/** The heading's three phrases, shown one per hammer blow; the third is emphasised. */
const PHRASES = {
  en: ['I build mobile and full-stack apps', 'with Angular,', 'from idea to store.'],
  es: ['Desarrollo apps móviles y fullstack', 'con Angular,', 'de la idea a la tienda.'],
};

/** A frame image whose decoding the test finishes. */
class FakeImage {
  static created: FakeImage[] = [];
  src = '';
  naturalWidth = 0;
  naturalHeight = 0;
  finish: (() => void) | undefined;
  constructor() {
    FakeImage.created.push(this);
  }
  decode(): Promise<void> {
    return new Promise((resolve) => (this.finish = resolve));
  }
}

let fixture: ComponentFixture<ForgeIntro> | undefined;

async function render(): Promise<HTMLElement> {
  const created = TestBed.createComponent(ForgeIntro);
  fixture = created;
  await created.whenStable();
  return created.nativeElement as HTMLElement;
}

/** Spanish translation of each headline phrase, by English source, read from the translation file. */
function spanishHeadline(): Map<string, string> {
  const xlf = readFileSync(resolve(process.cwd(), 'src', 'locale', 'messages.es.xlf'), 'utf8');
  const units = [...xlf.matchAll(/<trans-unit [^>]*>([\s\S]*?)<\/trans-unit>/g)]
    .map(([, unit]) => unit)
    .filter((unit) => unit.includes('<note priority="1" from="meaning">home headline</note>'));
  return new Map(
    units.map((unit) => [
      /<source>([^<]*)<\/source>/.exec(unit)?.[1] ?? '',
      /<target[^>]*>([^<]*)<\/target>/.exec(unit)?.[1] ?? '',
    ]),
  );
}

/** Answers every media query as the visitor's system would, with or without reduced motion. */
function stubMotionPreference(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reduce : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

function phrases(host: HTMLElement): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>('h1 .phrase')];
}

function isShown(element: HTMLElement): boolean {
  const style = getComputedStyle(element);
  return style.visibility !== 'hidden' && style.opacity !== '0' && style.display !== 'none';
}

describe('ForgeIntro', () => {
  let requestFrame: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fixture = undefined;
    FakeImage.created = [];
    vi.stubGlobal('Image', FakeImage);
    // Animation frames never come: the tests drive the player through its first update only.
    requestFrame = vi.fn(() => 1);
    vi.stubGlobal('requestAnimationFrame', requestFrame);
  });

  afterEach(() => {
    // Stop the player before its globals go and the motion attribute changes under it.
    fixture?.destroy();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('data-motion');
    document.documentElement.classList.remove('js');
    globalThis.ngServerMode = undefined;
  });

  describe('decorative scene', () => {
    it('hides the frames from assistive technology', async () => {
      stubMotionPreference(false);
      const host = await render();

      const art = [...host.querySelectorAll('picture, canvas')];
      expect(art.length).toBeGreaterThan(0);
      for (const element of art) {
        expect(element.closest('[aria-hidden="true"]'), element.tagName).not.toBeNull();
      }
      expect(host.querySelector('img')?.getAttribute('alt')).toBe('');
    });

    it('has nothing focusable', async () => {
      stubMotionPreference(false);
      const host = await render();

      expect(
        host.querySelectorAll('a, button, input, select, textarea, iframe, video, [tabindex]'),
      ).toHaveLength(0);
    });
  });

  describe('sparks', () => {
    function sparkStyles(host: HTMLElement, band: 'start' | 'end'): (string | null)[] {
      return [...host.querySelectorAll(`.stage .sparks .spark-band-${band} .spark`)].map((spark) =>
        spark.getAttribute('style'),
      );
    }

    function setVisibility(state: DocumentVisibilityState): void {
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
      document.dispatchEvent(new Event('visibilitychange'));
    }

    it('rise in each side margin of the stage: 10 sparks per band', async () => {
      stubMotionPreference(false);
      const host = await render();

      expect(sparkStyles(host, 'start')).toHaveLength(10);
      expect(sparkStyles(host, 'end')).toHaveLength(10);
    });

    it('are decorative: hidden from assistive technology', async () => {
      stubMotionPreference(false);
      const host = await render();

      expect(host.querySelector('.stage .sparks')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('are placed the same way on every render, each with its position, size, timing and colour', async () => {
      stubMotionPreference(false);
      const first = await render();
      const styles = [...sparkStyles(first, 'start'), ...sparkStyles(first, 'end')];
      fixture?.destroy();
      const second = await render();

      expect([...sparkStyles(second, 'start'), ...sparkStyles(second, 'end')]).toEqual(styles);
      for (const style of styles) {
        for (const property of [
          'left',
          'top',
          '--size',
          '--delay',
          '--duration',
          '--spark-color',
        ]) {
          expect(style).toContain(property);
        }
      }
    });

    it('start resting when the page is already hidden', async () => {
      stubMotionPreference(false);
      vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
      const host = await render();

      expect(host.classList.contains('resting')).toBe(true);
    });

    it('rest while the page is hidden and run again when it is shown', async () => {
      stubMotionPreference(false);
      const host = await render();
      expect(host.classList.contains('resting')).toBe(false);

      setVisibility('hidden');
      await fixture?.whenStable();
      expect(host.classList.contains('resting')).toBe(true);

      setVisibility('visible');
      await fixture?.whenStable();
      expect(host.classList.contains('resting')).toBe(false);
    });
  });

  describe('still frame', () => {
    const { wide, tall } = FORGE_INTRO_FRAMES.framings;

    it('shows the wide framing’s first frame as the page’s first image, with its size reserved', async () => {
      const img = (await render()).querySelector('picture img');

      expect(img?.getAttribute('src')).toBe('forge-intro/wide/000.webp');
      expect(img?.getAttribute('width')).toBe(String(wide.width));
      expect(img?.getAttribute('height')).toBe(String(wide.height));
      expect(img?.getAttribute('fetchpriority')).toBe('high');
      expect(img?.hasAttribute('loading')).toBe(false);
    });

    it('switches to the tall framing’s first frame on screens taller than wide', async () => {
      const source = (await render()).querySelector('picture source');

      expect(source?.getAttribute('media')).toBe('(max-aspect-ratio: 1/1)');
      expect(source?.getAttribute('srcset')).toBe('forge-intro/tall/000.webp');
      expect(source?.getAttribute('width')).toBe(String(tall.width));
      expect(source?.getAttribute('height')).toBe(String(tall.height));
    });

    it('gives the styles each framing’s proportions, to fit the overlay to the drawn frame', async () => {
      await render();
      const host = (fixture?.nativeElement as HTMLElement).style;

      expect(Number(host.getPropertyValue('--frame-ratio-wide'))).toBeCloseTo(
        wide.width / wide.height,
      );
      expect(Number(host.getPropertyValue('--frame-ratio-tall'))).toBeCloseTo(
        tall.width / tall.height,
      );
    });
  });

  describe('heading', () => {
    it('is a level-one heading that names the intro and reads as one sentence', async () => {
      const host = await render();
      const heading = host.querySelector('h1');

      expect(host.querySelectorAll('h1')).toHaveLength(1);
      expect(heading?.textContent.replace(/\s+/g, ' ').trim()).toBe(PHRASES.en.join(' '));
      expect(host.querySelector('section')?.getAttribute('aria-labelledby')).toBe(heading?.id);
    });

    it('holds the three phrases in order, the third emphasised', async () => {
      const list = phrases(await render());

      expect(list.map((phrase) => phrase.textContent.trim())).toEqual(PHRASES.en);
      expect(list.map((phrase) => phrase.classList.contains('emphasis'))).toEqual([
        false,
        false,
        true,
      ]);
    });

    it('reads as one sentence in Spanish, phrase by phrase', () => {
      const units = spanishHeadline();
      expect([...units.keys()].sort()).toEqual([...PHRASES.en].sort());

      const spanish = PHRASES.en.map((phrase) => units.get(phrase));
      expect(spanish).toEqual(PHRASES.es);
      expect(spanish.join(' ')).toBe(
        'Desarrollo apps móviles y fullstack con Angular, de la idea a la tienda.',
      );
    });

    it('shows all three phrases when no player runs', async () => {
      stubMotionPreference(true);
      const host = await render();

      expect(host.hasAttribute('data-blow')).toBe(false);
      expect(phrases(host).every(isShown)).toBe(true);
    });

    it('shows the phrases landed so far on each blow, and keeps them', async () => {
      stubMotionPreference(true);
      const host = await render();

      const shown = ['0', '1', '2', '3'].map((blow) => {
        host.setAttribute('data-blow', blow);
        return phrases(host).map(isShown);
      });
      expect(shown).toEqual([
        [false, false, false],
        [true, false, false],
        [true, true, false],
        [true, true, true],
      ]);
    });

    it('marks the prerendered heading as waiting for the player', async () => {
      // The prerendered page, before the component has run in the browser. The styles hide a
      // waiting heading's phrases only under html.js with motion allowed and not paused, in a
      // media query that jsdom does not evaluate (checked in the browser).
      globalThis.ngServerMode = true;
      const host = await render();

      expect(host.querySelector('h1')?.classList.contains('waiting')).toBe(true);
    });

    it('stops waiting once ready, even when the player cannot start', async () => {
      // No media queries: the player is never created.
      document.documentElement.classList.add('js');
      const host = await render();

      expect(host.querySelector('h1')?.classList.contains('waiting')).toBe(false);
      expect(host.hasAttribute('data-blow')).toBe(false);
      expect(phrases(host).every(isShown)).toBe(true);
    });
  });

  describe('player', () => {
    it('starts with motion allowed: the stage gets a canvas and the heading waits for the blows', async () => {
      stubMotionPreference(false);
      const host = await render();

      expect(host.getAttribute('data-blow')).toBe('0');
      expect(host.querySelector('canvas')).not.toBeNull();
      // Hidden by opacity only, so assistive technology still reads the whole heading.
      expect(phrases(host).map(isShown)).toEqual([false, false, false]);
      expect(
        phrases(host).every((phrase) => getComputedStyle(phrase).visibility !== 'hidden'),
      ).toBe(true);
    });

    it('draws the frame the player shows on the canvas, at the frame’s size', async () => {
      stubMotionPreference(false);
      const drawImage = vi.fn();
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        () => ({ drawImage }) as unknown as CanvasRenderingContext2D,
      );
      const host = await render();

      const first = FakeImage.created[0];
      first.naturalWidth = 1280;
      first.naturalHeight = 720;
      first.finish?.();
      // The decode settles in a promise callback; the player then hands the frame over.
      await Promise.resolve();
      await Promise.resolve();
      await fixture?.whenStable();

      const canvas = host.querySelector('canvas');
      expect(first.src).toBe('forge-intro/wide/000.webp');
      expect(drawImage).toHaveBeenCalledWith(first, 0, 0);
      expect([canvas?.width, canvas?.height]).toEqual([1280, 720]);
    });

    it('stops when the component is destroyed', async () => {
      stubMotionPreference(false);
      await render();
      fixture?.destroy();
      fixture = undefined;
      requestFrame.mockClear();

      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
      expect(requestFrame).not.toHaveBeenCalled();
    });

    it('stays off when the visitor asks for reduced motion', async () => {
      stubMotionPreference(true);
      const host = await render();

      expect(host.hasAttribute('data-blow')).toBe(false);
      expect(host.querySelector('canvas')).toBeNull();
    });

    it('stays off when the visitor paused the animations', async () => {
      stubMotionPreference(false);
      document.documentElement.setAttribute('data-motion', 'paused');
      const host = await render();

      expect(host.hasAttribute('data-blow')).toBe(false);
      expect(host.querySelector('canvas')).toBeNull();
    });

    it('stays off while the page is prerendered', async () => {
      stubMotionPreference(false);
      // Angular's prerender flag: `afterNextRender` callbacks never run under it.
      globalThis.ngServerMode = true;
      const host = await render();

      expect(host.hasAttribute('data-blow')).toBe(false);
      expect(host.querySelector('canvas')).toBeNull();
      expect(phrases(host)).toHaveLength(3);
    });
  });
});
