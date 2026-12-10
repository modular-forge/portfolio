/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { MotionToggle } from './motion-toggle';

async function render(): Promise<{
  button: HTMLButtonElement;
  settle: () => Promise<void>;
}> {
  const fixture = TestBed.createComponent(MotionToggle);
  await fixture.whenStable();
  const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  return { button, settle: () => fixture.whenStable() };
}

/**
 * The Spanish target of the translation unit whose English source is `source`. It checks the
 * translation file the Spanish build is made from, not a rendered Spanish page.
 */
function spanish(source: string): string | undefined {
  const xlf = readFileSync(resolve(process.cwd(), 'src/locale/messages.es.xlf'), 'utf-8');
  const unit = new RegExp(`<source>${source}</source>\\s*<target[^>]*>([^<]*)</target>`);
  return unit.exec(xlf)?.[1];
}

const root = document.documentElement;

describe('MotionToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    root.removeAttribute('data-motion');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    root.removeAttribute('data-motion');
    localStorage.clear();
  });

  it('offers to pause the animations while they run', async () => {
    const { button } = await render();

    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Pause animations');
    expect(button.querySelector('[data-icon="pause"]')).not.toBeNull();
  });

  it('offers to resume when the page starts paused', async () => {
    root.setAttribute('data-motion', 'paused');
    const { button } = await render();

    expect(button.getAttribute('aria-label')).toBe('Resume animations');
    expect(button.querySelector('[data-icon="play"]')).not.toBeNull();
  });

  it('pauses on the root element and remembers it, then resumes and forgets it', async () => {
    const { button, settle } = await render();

    button.click();
    await settle();

    expect(root.getAttribute('data-motion')).toBe('paused');
    expect(localStorage.getItem('motion')).toBe('paused');
    expect(button.getAttribute('aria-label')).toBe('Resume animations');

    button.click();
    await settle();

    expect(root.hasAttribute('data-motion')).toBe(false);
    expect(localStorage.getItem('motion')).toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Pause animations');
  });

  it('shows its name as the label for the phone menu, kept out of the accessibility tree', async () => {
    const { button, settle } = await render();
    const label = button.querySelector('.toggle-label')!;

    expect(label.textContent?.trim()).toBe(button.getAttribute('aria-label'));
    expect(label.getAttribute('aria-hidden')).toBe('true');

    button.click();
    await settle();

    expect(label.textContent?.trim()).toBe('Resume animations');
  });

  it('still switches when the browser blocks storage', async () => {
    const blocked = (): never => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
    const { button, settle } = await render();

    button.click();
    await settle();
    expect(root.getAttribute('data-motion')).toBe('paused');

    button.click();
    await settle();
    expect(root.hasAttribute('data-motion')).toBe(false);
  });

  it('is named in Spanish in the Spanish build', () => {
    expect(spanish('Pause animations')).toBe('Pausar animaciones');
    expect(spanish('Resume animations')).toBe('Reanudar animaciones');
  });
});
