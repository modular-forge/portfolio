import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from '../../home/home';
import { SECTION_LINKS } from './section-links';

describe('SECTION_LINKS', () => {
  it('points at sections of the home page, in page order', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const home = fixture.nativeElement as HTMLElement;

    const sectionIds = Array.from(home.querySelectorAll('section[id]'), ({ id }) => id);
    const linked = SECTION_LINKS.map(({ fragment }) => fragment);
    expect(sectionIds.filter((id) => linked.includes(id))).toEqual(linked);
  });
});
