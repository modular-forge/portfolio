import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  ResolveFn,
  RouterStateSnapshot,
  convertToParamMap,
} from '@angular/router';
import {
  entryBodyResolver,
  entryDescriptionResolver,
  entryResolver,
  entryTitleResolver,
} from './entry.resolvers';
import { ENTRIES } from './projects.data';

/** Runs a resolver for `/projects/<slug>` in the given build language. */
function resolve<T>(resolver: ResolveFn<T>, slug: string, locale = 'en'): T | Promise<T> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const route = { paramMap: convertToParamMap({ slug }) } as ActivatedRouteSnapshot;
  // These resolvers return plain values or promises, never an observable or a redirect.
  return TestBed.runInInjectionContext(() => resolver(route, {} as RouterStateSnapshot)) as
    T | Promise<T>;
}

describe('entry resolvers', () => {
  describe('for a project', () => {
    it('finds the project of the slug', () => {
      expect(resolve(entryResolver, 'ci-web')).toMatchObject({ type: 'project', name: 'ci-web' });
    });

    it('loads no body', async () => {
      expect(await resolve(entryBodyResolver, 'ci-web')).toBeNull();
    });

    it('names the project and the owner in the title', () => {
      expect(resolve(entryTitleResolver, 'ci-web')).toBe('ci-web · Jesús García Pérez');
    });

    it('describes the page with the summary in the build language', () => {
      expect(resolve(entryDescriptionResolver, 'dianto', 'es')).toMatch(
        /^Un diario de entrenamiento móvil/,
      );
    });
  });

  describe('for an article', () => {
    it('finds the article of the slug', () => {
      expect(resolve(entryResolver, 'forging-the-portfolio')).toMatchObject({
        type: 'article',
        slug: 'forging-the-portfolio',
      });
    });

    it('loads the body of every article', async () => {
      for (const article of ENTRIES.filter((entry) => entry.type === 'article')) {
        expect(await resolve(entryBodyResolver, article.slug)).toBe(await article.body());
        TestBed.resetTestingModule();
      }
    });

    it('names the article in the build language and the owner in the title', () => {
      expect(resolve(entryTitleResolver, 'forging-the-portfolio', 'es')).toBe(
        'Forjando el portfolio · Jesús García Pérez',
      );
    });

    it('describes the page with the summary in the build language', () => {
      expect(resolve(entryDescriptionResolver, 'forging-the-portfolio', 'es')).toMatch(
        /^Cómo se rediseñó este sitio como una forja/,
      );
    });
  });

  describe('for an unknown slug', () => {
    it('resolves no entry', () => {
      expect(resolve(entryResolver, 'anvi')).toBeNull();
    });

    it('loads no body', async () => {
      expect(await resolve(entryBodyResolver, 'anvi')).toBeNull();
    });

    it('gives a not-found title', () => {
      expect(resolve(entryTitleResolver, 'anvi')).toBe('Project not found · Jesús García Pérez');
    });

    it('gives no description of its own', () => {
      expect(resolve(entryDescriptionResolver, 'anvi')).toBeUndefined();
    });
  });
});
