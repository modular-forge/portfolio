import { Component, LOCALE_ID } from '@angular/core';
import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LanguageSwitcher } from './language-switcher';

@Component({ template: '<app-language-switcher />', imports: [LanguageSwitcher] })
class Page {}

async function createHarness(localeId: string): Promise<RouterTestingHarness> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Page },
        { path: 'projects/:slug', component: Page },
      ]),
      { provide: LOCALE_ID, useValue: localeId },
    ],
  });
  return RouterTestingHarness.create();
}

async function visit(harness: RouterTestingHarness, url: string): Promise<HTMLElement> {
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  return harness.fixture.nativeElement as HTMLElement;
}

async function render(localeId: string, url: string): Promise<HTMLElement> {
  return visit(await createHarness(localeId), url);
}

describe('LanguageSwitcher', () => {
  it('links an English page to the same page in Spanish', async () => {
    const page = await render('en', '/projects/dianto');
    const link = page.querySelector('a');

    expect(link?.getAttribute('href')).toBe('/es/projects/dianto');
    expect(link?.getAttribute('hreflang')).toBe('es');
    expect(link?.getAttribute('lang')).toBe('es');
    expect(link?.textContent.trim()).toBe('ES');
    expect(link?.getAttribute('aria-label')).toBe('Español');
  });

  it('links a Spanish page to the same page in English', async () => {
    const page = await render('es', '/');
    const link = page.querySelector('a');

    expect(link?.getAttribute('href')).toBe('/en/');
    expect(link?.getAttribute('hreflang')).toBe('en');
    expect(link?.getAttribute('lang')).toBe('en');
    expect(link?.textContent.trim()).toBe('EN');
    expect(link?.getAttribute('aria-label')).toBe('English');
  });

  it('shows both languages in the order ES, EN', async () => {
    const page = await render('en', '/');
    const cells = [...page.querySelectorAll('.cell')].map((cell) => cell.textContent.trim());

    expect(cells).toEqual(['ES', 'EN']);
  });

  it('marks the current language as current and does not link it', async () => {
    const page = await render('es', '/');
    const current = page.querySelector('[aria-current]');

    expect(current?.textContent.trim()).toBe('ES');
    expect(current?.getAttribute('aria-current')).toBe('true');
    expect(current?.getAttribute('lang')).toBe('es');
    expect(current?.getAttribute('aria-label')).toBe('Español');
    expect(current?.tagName).not.toBe('A');
    expect(page.querySelectorAll('a')).toHaveLength(1);
  });

  it('places the cells in a named navigation region', async () => {
    const page = await render('en', '/');
    const nav = page.querySelector('nav');

    expect(nav?.getAttribute('aria-label')).toBe('Language');
    expect(nav?.querySelector('a')).not.toBeNull();
  });

  it('stores nothing on the device', async () => {
    localStorage.clear();
    const page = await render('en', '/');
    const link = page.querySelector('a')!;
    link.addEventListener('click', (event) => event.preventDefault());
    link.click();

    expect(localStorage).toHaveLength(0);
    expect(document.cookie).toBe('');
  });

  it('starts from the browser location before the first navigation ends', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideLocationMocks(),
        { provide: LOCALE_ID, useValue: 'en' },
      ],
    });
    TestBed.inject(Location).go('/projects/dianto');
    const fixture = TestBed.createComponent(LanguageSwitcher);
    await fixture.whenStable();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a');
    expect(link?.getAttribute('href')).toBe('/es/projects/dianto');
  });

  it('follows navigations to other pages', async () => {
    const harness = await createHarness('en');
    await visit(harness, '/');
    const page = await visit(harness, '/projects/other');

    const link = page.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/es/projects/other');
  });
});
