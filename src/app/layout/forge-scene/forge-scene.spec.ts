import { TestBed } from '@angular/core/testing';
import { ForgeScene } from './forge-scene';
import { FORGE_SCENE_PIECES } from './forge-scene.pieces';

async function render(): Promise<{ host: HTMLElement; settle: () => Promise<void> }> {
  const fixture = TestBed.createComponent(ForgeScene);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, settle: () => fixture.whenStable() };
}

function piece(host: HTMLElement, name: string): HTMLElement {
  const found = host.querySelector<HTMLElement>(`[data-piece="${name}"]`);
  if (!found) throw new Error(`no piece ${name}`);
  return found;
}

describe('ForgeScene', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is decorative: hidden from assistive technology and never in the way of the pointer', async () => {
    const { host } = await render();

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(host).pointerEvents).toBe('none');
  });

  it('holds nothing that can take focus', async () => {
    const { host } = await render();
    const focusable = host.querySelectorAll(
      'a, button, input, select, textarea, iframe, [tabindex], [contenteditable]',
    );

    expect(focusable).toHaveLength(0);
    for (const svg of host.querySelectorAll('svg')) {
      expect(svg.getAttribute('focusable')).toBe('false');
    }
  });

  it('shows the forge, coal, anvil, tool cabinet, quench tub and workbench in page order', async () => {
    const { host } = await render();
    const pieces = [...host.querySelectorAll('[data-piece]')].map((element) =>
      element.getAttribute('data-piece'),
    );

    expect(pieces).toEqual(['cabinet', 'coal', 'forge', 'anvil', 'workbench', 'tub']);
  });

  it('shows each piece as rendered images; the only drawing is the steam over the tub', async () => {
    const { host } = await render();

    for (const element of host.querySelectorAll('[data-piece]')) {
      expect(element.querySelectorAll('img').length).toBeGreaterThan(0);
    }
    const drawings = [...host.querySelectorAll('svg')].map((svg) => ({
      piece: svg.closest('[data-piece]')?.getAttribute('data-piece'),
      kind: svg.getAttribute('class'),
    }));
    expect(drawings).toEqual([{ piece: 'tub', kind: 'steam-cloud' }]);
  });

  describe.each(FORGE_SCENE_PIECES)('$name', ({ name, width, height }) => {
    it.each(['dark', 'light'])(
      'has a decorative, lazily loaded %s-theme image, sized and offered at 1x and 2x',
      async (theme) => {
        const { host } = await render();
        const img = piece(host, name).querySelector(`img.${theme}`);
        const file = (w: number): string => `forge-scene/${theme}/${name}-${w}.webp`;

        expect(img?.getAttribute('alt')).toBe('');
        expect(img?.getAttribute('loading')).toBe('lazy');
        expect(img?.getAttribute('decoding')).toBe('async');
        expect(img?.getAttribute('width')).toBe(String(width));
        expect(img?.getAttribute('height')).toBe(String(height));
        expect(img?.getAttribute('src')).toBe(file(width));
        expect(img?.getAttribute('srcset')).toBe(
          `${file(width)} ${width}w, ${file(width * 2)} ${width * 2}w`,
        );
        expect(img?.getAttribute('sizes')).toBe(`${width}px`);
      },
    );

    it('has exactly one image per theme', async () => {
      const { host } = await render();
      const classes = [...piece(host, name).querySelectorAll('img')].map((img) => img.className);

      expect(classes).toEqual(['dark', 'light']);
    });
  });

  it('lights the fire, the coal and the hot bar, and steams the tub, at their anchors', async () => {
    const { host } = await render();
    const effects: Record<string, string> = {
      forge: '.glow',
      coal: '.glow',
      anvil: '.glow',
      tub: '.steam-cloud',
    };

    for (const { name, anchor } of FORGE_SCENE_PIECES) {
      const effect = piece(host, name).querySelector<HTMLElement>(
        effects[name] ?? '.glow, .steam-cloud',
      );
      if (anchor === null) {
        expect(effect, name).toBeNull();
        continue;
      }
      expect(effect?.style.left, name).toBe(`${anchor.x}%`);
      expect(effect?.style.top, name).toBe(`${anchor.y}%`);
    }
  });

  it('sends 14 embers up from the forge, the same way on every render', async () => {
    const embers = (host: HTMLElement): (string | null)[] =>
      [...host.querySelectorAll('.embers .spark')].map((ember) => ember.getAttribute('style'));
    const first = (await render()).host;
    const second = (await render()).host;

    expect(embers(first)).toHaveLength(14);
    expect(embers(second)).toEqual(embers(first));
  });

  it('rests while the page is hidden', async () => {
    const { host, settle } = await render();

    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();

    expect(host.classList.contains('resting')).toBe(true);
  });
});
