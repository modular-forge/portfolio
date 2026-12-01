import { routes } from './app.routes';

describe('routes', () => {
  it('gives the home page a title and description that name the owner', () => {
    const home = routes.find((route) => route.path === '');

    expect(home?.data?.['title']).toContain('Jesús García Pérez');
    expect(home?.data?.['description']).toContain('Jesús García Pérez');
  });
});
