import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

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
});
