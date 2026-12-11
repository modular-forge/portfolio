import { TestBed } from '@angular/core/testing';
import { ArticleCode } from './article-code';

const CODE =
  'export const appConfig = {\n  providers: [provideClientHydration(withI18nSupport())],\n};';

/** jsdom has no layout: each spec says how wide the code is and how wide its box is. */
const geometry = { scrollWidth: 0, clientWidth: 0 };
const restorers: (() => void)[] = [];
let resize: (() => void) | undefined;
let observed: Element[] = [];

/** Overrides a layout property on `Element.prototype`, where jsdom defines it, for one spec. */
function define(name: 'scrollWidth' | 'clientWidth'): void {
  const original = Object.getOwnPropertyDescriptor(Element.prototype, name);
  Object.defineProperty(Element.prototype, name, {
    configurable: true,
    get: () => geometry[name],
  });
  restorers.push(() => {
    if (original) Object.defineProperty(Element.prototype, name, original);
  });
}

async function render(label?: string): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(ArticleCode);
  fixture.componentRef.setInput('code', CODE);
  fixture.componentRef.setInput('labelId', 'code-1-2');
  if (label) fixture.componentRef.setInput('label', label);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ArticleCode', () => {
  beforeEach(() => {
    geometry.scrollWidth = 300;
    geometry.clientWidth = 300;
    resize = undefined;
    observed = [];
    define('scrollWidth');
    define('clientWidth');
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe(target: Element): void {
          observed.push(target);
        }
        disconnect(): void {
          resize = undefined;
        }
      },
    );
  });

  afterEach(() => {
    restorers.splice(0).forEach((restore) => restore());
    vi.unstubAllGlobals();
  });

  it('shows the code as written, with its line breaks, in pre and code', async () => {
    const code = (await render()).querySelector('pre > code');

    expect(code?.textContent).toBe(CODE);
  });

  it('shows the label and names the code by it', async () => {
    const element = await render('src/app/app.config.ts');
    const label = element.querySelector('.label');
    const box = element.querySelector('.scroll');

    expect(label?.textContent.trim()).toBe('src/app/app.config.ts');
    expect(label?.id).toBe('code-1-2');
    expect(box?.getAttribute('role')).toBe('group');
    expect(box?.getAttribute('aria-labelledby')).toBe('code-1-2');
    expect(box?.hasAttribute('aria-label')).toBe(false);
  });

  it('has a name of its own when it has no label', async () => {
    const element = await render();
    const box = element.querySelector('.scroll');

    expect(element.querySelector('.label')).toBeNull();
    expect(box?.getAttribute('aria-label')).toBe('Code excerpt');
    expect(box?.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('takes no keyboard stop while the code fits', async () => {
    const box = (await render()).querySelector('.scroll');

    expect(box?.hasAttribute('tabindex')).toBe(false);
  });

  it('can take the focus, to scroll with the arrow keys, when the code is wider than its box', async () => {
    geometry.scrollWidth = 600;
    const box = (await render()).querySelector('.scroll');

    expect(box?.getAttribute('tabindex')).toBe('0');
  });

  it('follows the box and the code when their widths change, and stops when destroyed', async () => {
    const fixture = TestBed.createComponent(ArticleCode);
    fixture.componentRef.setInput('code', CODE);
    fixture.componentRef.setInput('labelId', 'code-1-1');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const box = element.querySelector('.scroll');

    expect(observed).toEqual([box, element.querySelector('code')]);

    geometry.clientWidth = 200;
    resize?.();
    await fixture.whenStable();

    expect(box?.getAttribute('tabindex')).toBe('0');

    fixture.destroy();
    expect(resize).toBeUndefined();
  });
});
