import { TestBed } from '@angular/core/testing';
import { ThemeToggle } from './theme-toggle';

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

  it('starts dark and offers the light theme, without reading the system scheme', async () => {
    const matchMedia = vi.fn(() => ({ matches: true }));
    vi.stubGlobal('matchMedia', matchMedia);
    const { button } = await render();

    expect(matchMedia).not.toHaveBeenCalled();

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
    expect(button.querySelector('[data-icon="sun"]')).not.toBeNull();
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('shows its name as the label for the phone menu, kept out of the accessibility tree', async () => {
    const { button, settle } = await render();
    const label = button.querySelector('.toggle-label')!;

    expect(label.textContent?.trim()).toBe(button.getAttribute('aria-label'));
    expect(label.getAttribute('aria-hidden')).toBe('true');

    button.click();
    await settle();

    expect(label.textContent?.trim()).toBe('Switch to dark theme');
  });

  it('starts from the light theme the visitor chose before', async () => {
    root.setAttribute('data-theme', 'light');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');
    expect(button.querySelector('[data-icon="moon"]')).not.toBeNull();
  });

  it('starts dark when the root element is marked as dark', async () => {
    root.setAttribute('data-theme', 'dark');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('switches the theme on the root element and remembers it', async () => {
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(button.getAttribute('aria-label')).toBe('Switch to dark theme');

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(button.getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('still switches when the browser blocks storage', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-theme')).toBe('light');
  });
});
