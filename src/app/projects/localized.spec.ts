import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectLocalized } from './localized';

const text = { en: 'Published', es: 'Publicado' };

describe('injectLocalized', () => {
  it('picks the English text in the English build', () => {
    const localized = TestBed.runInInjectionContext(injectLocalized);

    expect(localized(text)).toBe('Published');
  });

  it('picks the Spanish text in the Spanish build', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'es' }] });
    const localized = TestBed.runInInjectionContext(injectLocalized);

    expect(localized(text)).toBe('Publicado');
  });
});
