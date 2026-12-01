import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  ResolveFn,
  RouterStateSnapshot,
  convertToParamMap,
} from '@angular/router';
import {
  projectDescriptionResolver,
  projectResolver,
  projectTitleResolver,
} from './project.resolvers';

/** Runs a resolver for `/projects/<slug>` in the given build language. */
function resolve<T>(resolver: ResolveFn<T>, slug: string, locale = 'en'): T {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const route = { paramMap: convertToParamMap({ slug }) } as ActivatedRouteSnapshot;
  // These resolvers return plain values, never a promise, observable or redirect.
  return TestBed.runInInjectionContext(() => resolver(route, {} as RouterStateSnapshot)) as T;
}

describe('project resolvers', () => {
  it('finds the project of the slug', () => {
    expect(resolve(projectResolver, 'ci-web')).toMatchObject({ name: 'ci-web' });
  });

  it('names the project and the owner in the title', () => {
    expect(resolve(projectTitleResolver, 'ci-web')).toBe('ci-web · Jesús García Pérez');
  });

  it('describes the page with the summary in the build language', () => {
    expect(resolve(projectDescriptionResolver, 'dianto', 'es')).toMatch(
      /^Un diario de entrenamiento móvil/,
    );
  });

  it('resolves no project for an unknown slug', () => {
    expect(resolve(projectResolver, 'anvi')).toBeNull();
  });

  it('gives an unknown slug a not-found title', () => {
    expect(resolve(projectTitleResolver, 'anvi')).toBe('Project not found · Jesús García Pérez');
  });

  it('gives an unknown slug no description of its own', () => {
    expect(resolve(projectDescriptionResolver, 'anvi')).toBeUndefined();
  });
});
