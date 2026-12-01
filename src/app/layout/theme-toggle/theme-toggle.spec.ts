import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';

/** Fakes the system colour scheme; returns a function that flips it and notifies listeners. */
function fakeSystemScheme(dark: boolean): (dark: boolean) => void {
  const listeners: ((event: MediaQueryListEvent) => void)[] = [];
  const query = {
    matches: dark,
    addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.push(listener),
    removeEventListener: () => undefined,
  };
  vi.stubGlobal('matchMedia', () => query);
  return (next: boolean) => {
    query.matches = next;
    listeners.forEach((listener) => listener({ matches: next } as MediaQueryListEvent));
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
    fakeSystemScheme(false);
    const { button } = await render();

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.querySelector('[data-icon="moon"]')).not.toBeNull();
  });

  it('starts from a theme already set on the root element', async () => {
    fakeSystemScheme(false);
    root.setAttribute('data-theme', 'dark');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(button.querySelector('[data-icon="sun"]')).not.toBeNull();
  });

  it('switches the theme on the root element and remembers it', async () => {
    fakeSystemScheme(false);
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
    const setSystemDark = fakeSystemScheme(false);
    const { button, settle } = await render();

    setSystemDark(true);
    await settle();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('ignores system changes once the visitor has chosen', async () => {
    const setSystemDark = fakeSystemScheme(false);
    const { button, settle } = await render();

    button.click();
    await settle();
    button.click();
    await settle();
    setSystemDark(true);
    await settle();

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
  });

  it('assumes the light scheme when the browser cannot report one', async () => {
    vi.stubGlobal('matchMedia', undefined);
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
  });

  it('still switches when the browser blocks storage', async () => {
    fakeSystemScheme(false);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('dark');
  });
});
