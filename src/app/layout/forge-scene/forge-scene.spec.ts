import { TestBed } from '@angular/core/testing';
import { ForgeScene } from './forge-scene';

async function render(): Promise<{ host: HTMLElement; settle: () => Promise<void> }> {
  const fixture = TestBed.createComponent(ForgeScene);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, settle: () => fixture.whenStable() };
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

  it('draws the forge, coal, anvil, tool cabinet, quench tub and workbench', async () => {
    const { host } = await render();
    const pieces = [...host.querySelectorAll('[data-piece]')].map((piece) =>
      piece.getAttribute('data-piece'),
    );

    expect(pieces).toEqual(['cabinet', 'coal', 'forge', 'anvil', 'workbench', 'tub']);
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
