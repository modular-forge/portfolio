import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SectionNav } from './section-nav';

async function render(): Promise<{ nav: HTMLElement; settle: () => Promise<void> }> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(SectionNav);
  await fixture.whenStable();
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  return {
    nav: fixture.nativeElement as HTMLElement,
    settle: () => fixture.whenStable(),
  };
}

/**
 * The test window is desktop-wide, where the menu button is hidden and cannot take focus. Tests of
 * the phone menu show it, as the phone layout in styles.scss does.
 */
function usePhoneLayout(nav: HTMLElement): void {
  button(nav).style.display = 'inline-flex';
}

function button(nav: HTMLElement): HTMLButtonElement {
  return nav.querySelector<HTMLButtonElement>('button.menu-button')!;
}

function list(nav: HTMLElement): HTMLElement {
  return nav.querySelector<HTMLElement>('ul.menu')!;
}

describe('SectionNav', () => {
  afterEach(() => {
    document.body.querySelectorAll('app-section-nav').forEach((el) => el.remove());
  });

  it('is a named navigation landmark with the section links in page order', async () => {
    const { nav } = await render();
    const landmark = nav.querySelector('nav')!;

    expect(landmark.getAttribute('aria-label')).toBe('Sections');
    const links = Array.from(landmark.querySelectorAll('a'), (a) => [
      a.textContent.trim(),
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Experience', '/#experience'],
      ['Education', '/#education'],
      ['Projects', '/#projects'],
      ['Contact', '/#contact'],
    ]);
  });

  it('holds the theme toggle and then the motion toggle at the end of the list', async () => {
    const { nav } = await render();
    const items = list(nav).children;

    expect(items[items.length - 2]?.querySelector('app-theme-toggle')).not.toBeNull();
    expect(items[items.length - 1]?.querySelector('app-motion-toggle')).not.toBeNull();
  });

  it('has a menu button that controls the list and starts closed', async () => {
    const { nav } = await render();

    expect(button(nav).getAttribute('type')).toBe('button');
    expect(button(nav).textContent.trim()).toBe('Menu');
    expect(button(nav).getAttribute('aria-controls')).toBe(list(nav).id);
    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
    expect(list(nav).classList.contains('open')).toBe(false);
  });

  it('opens and closes the menu with the button', async () => {
    const { nav, settle } = await render();

    button(nav).click();
    await settle();
    expect(button(nav).getAttribute('aria-expanded')).toBe('true');
    expect(list(nav).classList.contains('open')).toBe(true);

    button(nav).click();
    await settle();
    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the menu on Escape and returns focus to the button', async () => {
    const { nav, settle } = await render();
    usePhoneLayout(nav);
    button(nav).click();
    await settle();
    const link = list(nav).querySelector('a')!;
    link.focus();

    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();

    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button(nav));
  });

  it('leaves focus alone on Escape when the menu is closed', async () => {
    const { nav, settle } = await render();
    const link = list(nav).querySelector('a')!;
    link.focus();

    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();

    expect(document.activeElement).toBe(link);
  });

  it('closes the menu when a link is followed', async () => {
    const { nav, settle } = await render();
    button(nav).click();
    await settle();

    list(nav).querySelector('a')!.click();
    await settle();

    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the menu when focus moves outside it', async () => {
    const { nav, settle } = await render();
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    button(nav).click();
    await settle();
    const toggle = list(nav).querySelector('app-theme-toggle button')!;

    toggle.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
    await settle();

    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
    outside.remove();
  });

  it('stays open while focus moves inside it', async () => {
    const { nav, settle } = await render();
    button(nav).click();
    await settle();
    const [first, second] = Array.from(list(nav).querySelectorAll('a'));

    first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: second }));
    await settle();

    expect(button(nav).getAttribute('aria-expanded')).toBe('true');
  });

  it('closes the menu on a click outside it', async () => {
    const { nav, settle } = await render();
    button(nav).click();
    await settle();

    document.body.click();
    await settle();

    expect(button(nav).getAttribute('aria-expanded')).toBe('false');
  });
});
