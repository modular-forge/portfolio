/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInThisContext } from 'node:vm';

// public/theme-init.js runs before Angular, outside any component; this runs the shipped file
// against the test document to check what it does to the root element.
const source = readFileSync(resolve(process.cwd(), 'public/theme-init.js'), 'utf-8');
const run = (): void => {
  runInThisContext(source);
};
const root = document.documentElement;

describe('theme-init.js', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    root.removeAttribute('data-theme');
    root.removeAttribute('data-motion');
    root.classList.remove('js');
    localStorage.clear();
  });

  it('marks the page as running JavaScript', () => {
    run();
    expect(root.classList.contains('js')).toBe(true);
  });

  it('applies a stored theme', () => {
    localStorage.setItem('theme', 'light');
    run();
    expect(root.getAttribute('data-theme')).toBe('light');
  });

  it('leaves the dark default without a stored theme', () => {
    run();
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('ignores an unknown stored value', () => {
    localStorage.setItem('theme', 'purple');
    run();
    expect(root.hasAttribute('data-theme')).toBe(false);
  });

  it('applies stored paused animations', () => {
    localStorage.setItem('motion', 'paused');
    run();
    expect(root.getAttribute('data-motion')).toBe('paused');
  });

  it('leaves the animations running without a stored pause', () => {
    localStorage.setItem('motion', 'running');
    run();
    expect(root.hasAttribute('data-motion')).toBe(false);
  });

  it('keeps the dark default when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(run).not.toThrow();
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(root.hasAttribute('data-motion')).toBe(false);
    expect(root.classList.contains('js')).toBe(true);
  });
});
