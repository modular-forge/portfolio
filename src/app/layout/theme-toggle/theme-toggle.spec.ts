import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';

type Scheme = 'light' | 'dark' | 'none';

/**
 * Fakes the system colour scheme for every `prefers-color-scheme` query; `none` matches neither.
 * Returns a function that changes the scheme and notifies each query's listeners.
 */
function fakeSystemScheme(initial: Scheme): (next: Scheme) => void {
  let scheme = initial;
  const listeners: { media: string; listener: (event: MediaQueryListEvent) => void }[] = [];
  const matches = (media: string): boolean => media.includes(scheme);
  vi.stubGlobal('matchMedia', (media: string) => ({
    get matches() {
      return matches(media);
    },
    addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.push({ media, listener }),
    removeEventListener: () => undefined,
  }));
  return (next: Scheme) => {
    scheme = next;
    listeners.forEach(({ media, listener }) =>
      listener({ matches: matches(media) } as MediaQueryListEvent),
    );
  };
}

async function render(): Promise<{
  button: HTMLButtonElement;
  settle: () => Promise<void>;
}> {
  const fixture = TestBed.createComponent(ThemeToggle);
  await fixture.whenStable();
  const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  return { button, settle: () => fixture.whenStable() };
}

const root = document.documentElement;

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    root.removeAttribute('data-theme');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    root.removeAttribute('data-theme');
    localStorage.clear();
  });

  it('starts from the system light scheme and offers the dark theme', async () => {
    fakeSystemScheme('light');
    const { button } = await render();

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.querySelector('[data-icon="moon"]')).not.toBeNull();
  });

  it('shows its name as the label for the phone menu, kept out of the accessibility tree', async () => {
    fakeSystemScheme('light');
    const { button, settle } = await render();
    const label = button.querySelector('.toggle-label')!;

    expect(label.textContent?.trim()).toBe(button.getAttribute('aria-label'));
    expect(label.getAttribute('aria-hidden')).toBe('true');

    button.click();
    await settle();

    expect(label.textContent?.trim()).toBe('Switch to light theme');
  });

  it('starts from a theme already set on the root element', async () => {
    fakeSystemScheme('light');
    root.setAttribute('data-theme', 'dark');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(button.querySelector('[data-icon="sun"]')).not.toBeNull();
  });

  it('keeps a forced light theme over a dark system scheme', async () => {
    fakeSystemScheme('dark');
    root.setAttribute('data-theme', 'light');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.querySelector('[data-icon="moon"]')).not.toBeNull();
  });

  it('switches the theme on the root element and remembers it', async () => {
    fakeSystemScheme('light');
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('follows the system scheme until the visitor chooses', async () => {
    const setScheme = fakeSystemScheme('light');
    const { button, settle } = await render();

    setScheme('dark');
    await settle();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('ignores system changes once the visitor has chosen', async () => {
    const setScheme = fakeSystemScheme('light');
    const { button, settle } = await render();

    button.click();
    await settle();
    button.click();
    await settle();
    setScheme('dark');
    await settle();

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
  });

  it('starts from the system dark scheme and offers the light theme', async () => {
    fakeSystemScheme('dark');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(button.querySelector('[data-icon="sun"]')).not.toBeNull();
  });

  it('starts dark when the system reports no colour scheme', async () => {
    fakeSystemScheme('none');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('follows the system back to light until the visitor chooses', async () => {
    const setScheme = fakeSystemScheme('dark');
    const { button, settle } = await render();

    setScheme('light');
    await settle();

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
  });

  it('assumes the dark theme when the browser cannot report a scheme', async () => {
    vi.stubGlobal('matchMedia', undefined);
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('still switches when the browser blocks storage', async () => {
    fakeSystemScheme('light');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('dark');
  });
});
