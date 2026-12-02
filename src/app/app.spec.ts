import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { NEW_TAB_NOTE_ID } from './layout/external-link/external-link';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('App', () => {
  it('frames the page with one banner, one main and one content-info landmark', async () => {
    const page = await render();
    expect(page.querySelectorAll('header')).toHaveLength(1);
    expect(page.querySelectorAll('main')).toHaveLength(1);
    expect(page.querySelectorAll('footer')).toHaveLength(1);
    // Header and footer are landmarks only outside main and sectioning elements.
    expect(page.querySelectorAll('main header, main footer, section header')).toHaveLength(0);
  });

  it('shows no framework placeholder content', async () => {
    const page = await render();
    expect(page.querySelector('h1')).toBeNull();
    expect(page.textContent).not.toContain('Hello');
  });

  it('holds one hidden "opens in a new tab" note for every external link', async () => {
    const notes = (await render()).querySelectorAll(`#${NEW_TAB_NOTE_ID}`);

    expect(notes).toHaveLength(1);
    expect(notes[0].hasAttribute('hidden')).toBe(true);
    expect(notes[0].textContent.trim()).toBe('opens in a new tab');
  });
});
