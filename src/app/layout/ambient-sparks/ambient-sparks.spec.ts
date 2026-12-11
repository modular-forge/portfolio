import { TestBed } from '@angular/core/testing';
import { AmbientSparks } from './ambient-sparks';

async function render(): Promise<{ host: HTMLElement; settle: () => Promise<void> }> {
  const fixture = TestBed.createComponent(AmbientSparks);
  await fixture.whenStable();
  return { host: fixture.nativeElement as HTMLElement, settle: () => fixture.whenStable() };
}

/** The inline style of every spark in one band, in document order. */
function styles(host: HTMLElement, band: 'start' | 'end'): (string | null)[] {
  return [...host.querySelectorAll(`.spark-band-${band} .spark`)].map((spark) =>
    spark.getAttribute('style'),
  );
}

function setVisibility(state: DocumentVisibilityState): void {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('AmbientSparks', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is decorative: hidden from assistive technology and never in the way of the pointer', async () => {
    const { host } = await render();

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(host).pointerEvents).toBe('none');
  });

  it('draws 16 sparks in each side margin', async () => {
    const { host } = await render();

    expect(styles(host, 'start')).toHaveLength(16);
    expect(styles(host, 'end')).toHaveLength(16);
  });

  it('places the sparks the same way on every render', async () => {
    const first = (await render()).host;
    const second = (await render()).host;

    expect(styles(second, 'start')).toEqual(styles(first, 'start'));
    expect(styles(second, 'end')).toEqual(styles(first, 'end'));
    expect(styles(first, 'end')).not.toEqual(styles(first, 'start'));
  });

  it('gives each spark its position, size, timing and colour', async () => {
    const [style] = styles((await render()).host, 'start');

    for (const property of ['left', 'top', '--size', '--delay', '--duration', '--spark-color']) {
      expect(style).toContain(`${property}:`);
    }
  });

  it('starts resting when the page is already hidden', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const { host } = await render();

    expect(host.classList.contains('resting')).toBe(true);
  });

  it('rests while the page is hidden and resumes when it is shown again', async () => {
    const { host, settle } = await render();
    expect(host.classList.contains('resting')).toBe(false);

    setVisibility('hidden');
    await settle();
    expect(host.classList.contains('resting')).toBe(true);

    setVisibility('visible');
    await settle();
    expect(host.classList.contains('resting')).toBe(false);
  });
});
