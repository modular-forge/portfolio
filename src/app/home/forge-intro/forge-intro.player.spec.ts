import {
  FramePlayer,
  PlayerState,
  blowAt,
  frameAt,
  framingFor,
  loadOrder,
  nearestLoaded,
  scrollProgress,
} from './forge-intro.player';

const FRAMES = {
  count: 10,
  impacts: [3, 5, 8],
  framings: { wide: { width: 1280, height: 720 }, tall: { width: 540, height: 960 } },
} as const;

describe('scrollProgress', () => {
  it('is 0 before the section reaches the top and 1 once its end reaches the bottom', () => {
    expect(scrollProgress(100, 3000, 1000)).toBe(0);
    expect(scrollProgress(0, 3000, 1000)).toBe(0);
    expect(scrollProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(scrollProgress(-2000, 3000, 1000)).toBe(1);
    expect(scrollProgress(-2500, 3000, 1000)).toBe(1);
  });

  it('is 0 when the section is no taller than the screen', () => {
    expect(scrollProgress(-50, 1000, 1000)).toBe(0);
  });
});

describe('frameAt', () => {
  it('maps the scroll progress to the nearest frame, first to last', () => {
    expect(frameAt(0, 10)).toBe(0);
    expect(frameAt(0.5, 10)).toBe(5);
    expect(frameAt(0.52, 10)).toBe(5);
    expect(frameAt(1, 10)).toBe(9);
  });

  it('stays within the sequence', () => {
    expect(frameAt(-0.2, 10)).toBe(0);
    expect(frameAt(1.4, 10)).toBe(9);
  });
});

describe('blowAt', () => {
  it('counts the blows landed by a frame, from 0 before the first to 3 from the third on', () => {
    expect([0, 2, 3, 4, 5, 7, 8, 9].map((frame) => blowAt(frame, FRAMES.impacts))).toEqual([
      0, 0, 1, 1, 2, 2, 3, 3,
    ]);
  });
});

describe('nearestLoaded', () => {
  it('is the frame itself once it has loaded', () => {
    expect(nearestLoaded(4, new Set([0, 4, 5]))).toBe(4);
  });

  it('falls back to the nearest loaded frame, the earlier one on a tie', () => {
    expect(nearestLoaded(4, new Set([0, 6]))).toBe(6);
    expect(nearestLoaded(4, new Set([2, 6]))).toBe(2);
  });

  it('is undefined while nothing has loaded', () => {
    expect(nearestLoaded(4, new Set())).toBeUndefined();
  });
});

describe('loadOrder', () => {
  it('lists every frame once, nearest to the current one first', () => {
    expect(loadOrder(4, 7)).toEqual([4, 3, 5, 2, 6, 1, 0]);
    expect(loadOrder(0, 4)).toEqual([0, 1, 2, 3]);
  });
});

describe('framingFor', () => {
  it('uses the wide framing on screens wider than tall and the tall one otherwise', () => {
    expect(framingFor(1440, 900)).toBe('wide');
    expect(framingFor(390, 844)).toBe('tall');
    expect(framingFor(800, 800)).toBe('tall');
  });
});

/** An image whose decoding the test finishes with `load` or `fail`. */
class FakeImage {
  static created: FakeImage[] = [];
  src = '';
  settle: { load: () => void; fail: () => void } | undefined;
  constructor() {
    FakeImage.created.push(this);
  }
  decode(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.settle = { load: resolve, fail: () => reject(new Error('broken frame')) };
    });
  }
}

function frameName(frame: number): string {
  return `${String(frame).padStart(3, '0')}.webp`;
}

const ALL = Array.from({ length: 10 }, (_, i) => i);

describe('FramePlayer', () => {
  let states: PlayerState[];
  let drawn: string[];
  let top: number;
  let height: number;
  let reduce: boolean;
  let motionChange: (() => void) | undefined;
  let frameCallbacks: FrameRequestCallback[];
  let player: FramePlayer;
  const root = document.documentElement;

  function start(): void {
    const section = document.createElement('section');
    vi.spyOn(section, 'getBoundingClientRect').mockImplementation(
      () => ({ top, height }) as DOMRect,
    );
    player = new FramePlayer({
      view: window,
      section,
      frames: FRAMES,
      onState: (state) => states.push(state),
      draw: (image) => drawn.push(image.src),
    });
    player.start();
  }

  /** Runs the pending animation frame callbacks. */
  function nextFrame(): void {
    for (const callback of frameCallbacks.splice(0)) callback(0);
  }

  function scrollSectionTo(sectionTop: number): void {
    top = sectionTop;
    window.dispatchEvent(new Event('scroll'));
    nextFrame();
  }

  /** Lets the promise callbacks of a settled decode run. */
  async function flush(): Promise<void> {
    await Promise.resolve();
    await Promise.resolve();
  }

  /** Finishes the latest request for each frame, one after another. */
  async function settle(outcome: 'load' | 'fail', frames: readonly number[]): Promise<void> {
    for (const frame of frames) {
      FakeImage.created
        .filter((image) => image.src.endsWith(frameName(frame)))
        .at(-1)
        ?.settle?.[outcome]();
      await flush();
    }
  }

  const load = (...frames: number[]): Promise<void> => settle('load', frames);

  /** Loads frames as the player requests them until every frame has loaded. */
  async function loadAll(): Promise<void> {
    for (let round = 0; round < 3; round++) await load(...ALL);
  }

  function requests(frame: number, framing = 'wide'): number {
    const src = `forge-intro/${framing}/${frameName(frame)}`;
    return FakeImage.created.filter((image) => image.src === src).length;
  }

  function setVisibility(state: DocumentVisibilityState): void {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
    document.dispatchEvent(new Event('visibilitychange'));
  }

  function resize(width: number, viewportHeight: number): void {
    vi.stubGlobal('innerWidth', width);
    vi.stubGlobal('innerHeight', viewportHeight);
    window.dispatchEvent(new Event('resize'));
    nextFrame();
  }

  beforeEach(() => {
    states = [];
    drawn = [];
    top = 0;
    height = 3000;
    reduce = false;
    motionChange = undefined;
    frameCallbacks = [];
    FakeImage.created = [];
    vi.stubGlobal('Image', FakeImage);
    vi.stubGlobal('innerWidth', 1440);
    vi.stubGlobal('innerHeight', 1000);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frameCallbacks.push(callback);
      return frameCallbacks.length;
    });
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('prefers-reduced-motion') && reduce,
      media: query,
      addEventListener: (_: string, listener: () => void) => (motionChange = listener),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    player.stop();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    root.removeAttribute('data-motion');
  });

  it('plays from the first frame, before any blow', () => {
    start();

    expect(states).toEqual([{ playing: true, blow: 0 }]);
  });

  it('loads the framing that fits the screen, six frames at a time from the current one', () => {
    vi.stubGlobal('innerWidth', 390);
    vi.stubGlobal('innerHeight', 844);
    start();

    expect(FakeImage.created.map((image) => image.src)).toEqual(
      [0, 1, 2, 3, 4, 5].map((frame) => `forge-intro/tall/${frameName(frame)}`),
    );
  });

  it('requests the next nearest frame each time one settles, loaded or not', async () => {
    start();

    await load(0);
    await settle('fail', [1]);
    expect(FakeImage.created.map((image) => image.src.slice(-8))).toEqual(
      [0, 1, 2, 3, 4, 5, 6, 7].map(frameName),
    );
  });

  it('draws the frame for the scroll position and sets the blows landed so far', async () => {
    start();
    await loadAll();
    drawn = [];

    // 1000 px of 2000 px of scroll: frame 5 of 0 to 9, the second blow.
    scrollSectionTo(-1000);
    expect(drawn).toEqual(['forge-intro/wide/005.webp']);
    expect(states.at(-1)).toEqual({ playing: true, blow: 2 });

    scrollSectionTo(-2000);
    expect(drawn.at(-1)).toBe('forge-intro/wide/009.webp');
    expect(states.at(-1)).toEqual({ playing: true, blow: 3 });

    // Scrolling back plays backwards and takes the blows back.
    scrollSectionTo(0);
    expect(drawn.at(-1)).toBe('forge-intro/wide/000.webp');
    expect(states.at(-1)).toEqual({ playing: true, blow: 0 });
  });

  it('updates once per animation frame and draws only when the frame changes', async () => {
    start();
    await loadAll();
    drawn = [];

    top = -1000;
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('scroll'));
    expect(drawn).toEqual([]);
    expect(frameCallbacks).toHaveLength(1);

    nextFrame();
    scrollSectionTo(-1010);
    expect(drawn).toEqual(['forge-intro/wide/005.webp']);
  });

  it('measures again once the section has grown for playing', async () => {
    // One screen tall until the page lays it out for playing, and already scrolled into.
    height = 1000;
    top = -1000;
    start();
    await loadAll();
    drawn = [];

    height = 3000;
    nextFrame();
    expect(drawn).toEqual(['forge-intro/wide/005.webp']);
  });

  it('shows the nearest loaded frame until the right one arrives', async () => {
    start();
    await load(0);
    await load(6);
    drawn = [];

    scrollSectionTo(-1000);
    expect(drawn).toEqual(['forge-intro/wide/006.webp']);

    await load(5);
    expect(drawn).toEqual(['forge-intro/wide/006.webp', 'forge-intro/wide/005.webp']);
  });

  it('leaves a frame that fails to load to its neighbours and does not request it again', async () => {
    start();
    await load(0, 4, 6);
    await settle('fail', [5]);
    drawn = [];

    scrollSectionTo(-1000);
    expect(drawn).toEqual(['forge-intro/wide/004.webp']);
    expect(requests(5)).toBe(1);
  });

  it('switches to the other framing when the screen turns', async () => {
    start();
    await load(0);
    drawn = [];

    resize(390, 844);
    expect(drawn).toEqual([]);

    await load(0);
    expect(drawn).toEqual(['forge-intro/tall/000.webp']);
  });

  it('ignores the loads of a framing given up, even after turning back to it', async () => {
    start();
    const firstWide = [...FakeImage.created];

    resize(390, 844);
    resize(1440, 1000);
    for (const image of firstWide) image.settle?.load();
    await flush();

    // Nothing drawn from before and no extra requests: six wide frames asked again, each once.
    expect(drawn).toEqual([]);
    expect(FakeImage.created.filter((image) => image.src.includes('/wide/'))).toHaveLength(12);
    expect(requests(0)).toBe(2);

    await load(0);
    expect(drawn).toEqual(['forge-intro/wide/000.webp']);
  });

  it('stops when the visitor pauses the animations, and plays again on resume', async () => {
    start();
    await loadAll();

    root.setAttribute('data-motion', 'paused');
    await vi.waitFor(() => expect(states.at(-1)).toEqual({ playing: false, blow: 0 }));

    drawn = [];
    scrollSectionTo(-1000);
    expect(drawn).toEqual([]);

    root.removeAttribute('data-motion');
    await vi.waitFor(() => expect(states.at(-1)?.playing).toBe(true));
    expect(drawn).toEqual(['forge-intro/wide/005.webp']);
  });

  it('follows the reduced motion preference when it changes', () => {
    start();

    reduce = true;
    motionChange?.();
    expect(states.at(-1)).toEqual({ playing: false, blow: 0 });

    reduce = false;
    motionChange?.();
    expect(states.at(-1)).toEqual({ playing: true, blow: 0 });
  });

  it('never plays with reduced motion or when already paused', () => {
    reduce = true;
    start();
    player.stop();

    reduce = false;
    root.setAttribute('data-motion', 'paused');
    start();

    expect(states).toEqual([]);
    expect(FakeImage.created).toHaveLength(0);
  });

  it('rests while the page is hidden and catches up when shown again', async () => {
    start();
    await loadAll();
    drawn = [];

    setVisibility('hidden');
    scrollSectionTo(-1000);
    expect(drawn).toEqual([]);

    setVisibility('visible');
    nextFrame();
    expect(drawn).toEqual(['forge-intro/wide/005.webp']);
  });

  it('stops for good: no more drawing, and loads that arrive late are ignored', async () => {
    start();
    await load(0);
    player.stop();
    player.stop();
    drawn = [];
    const created = FakeImage.created.length;

    await load(1);
    scrollSectionTo(-1000);
    expect(drawn).toEqual([]);
    expect(FakeImage.created).toHaveLength(created);
    expect(states).toEqual([
      { playing: true, blow: 0 },
      { playing: false, blow: 0 },
    ]);
  });
});
