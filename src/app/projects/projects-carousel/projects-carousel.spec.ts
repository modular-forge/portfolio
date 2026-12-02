import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PROJECTS } from '../projects.data';
import { ProjectsCarousel } from './projects-carousel';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ProjectsCarousel);
  fixture.componentRef.setInput('projects', PROJECTS);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectsCarousel', () => {
  it('is a group announced as a carousel of projects, not another landmark', async () => {
    const element = await render();
    const carousel = element.querySelector('[aria-roledescription="carousel"]');

    expect(carousel?.getAttribute('role')).toBe('group');
    expect(carousel?.getAttribute('aria-label')).toBe('Projects');
    expect(element.querySelector('[role="region"], section')).toBeNull();
  });

  it('has a named list that keyboard users can focus to scroll', async () => {
    const track = (await render()).querySelector('ul');

    expect(track?.getAttribute('role')).toBe('list');
    expect(track?.getAttribute('tabindex')).toBe('0');
    expect(track?.getAttribute('aria-label')).toBe('Project cards');
  });

  it('shows one slide per project, in order, labelled with its position', async () => {
    const slides = Array.from((await render()).querySelector('ul')?.children ?? []);

    expect(slides.map((slide) => slide.querySelector('h3')?.textContent.trim())).toEqual(
      PROJECTS.map((project) => project.name),
    );
    expect(slides.map((slide) => slide.getAttribute('aria-roledescription'))).toEqual(
      PROJECTS.map(() => 'slide'),
    );
    expect(slides.map((slide) => slide.getAttribute('aria-label'))).toEqual(
      PROJECTS.map((_, index) => `${index + 1} of ${PROJECTS.length}`),
    );
  });

  it('offers previous and next buttons named for what they do, before the track', async () => {
    const element = await render();
    const buttons = Array.from(element.querySelectorAll('button'));

    // The arrow is decorative (aria-hidden); the name is the rest of the text.
    expect(
      buttons.map((button) => button.querySelector('.visually-hidden')?.textContent.trim()),
    ).toEqual(['Previous projects', 'Next projects']);
    expect(
      buttons.map((button) => button.querySelector('[aria-hidden="true"]')?.textContent),
    ).toEqual(['←', '→']);
    expect(buttons.every((button) => button.type === 'button')).toBe(true);
    const track = element.querySelector('ul');
    expect(track).not.toBeNull();
    expect(
      buttons.every(
        (button) =>
          !!track && button.compareDocumentPosition(track) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
  });

  it('has a polite status that says nothing on load', async () => {
    const status = (await render()).querySelector('[role="status"]');

    expect(status?.getAttribute('aria-live')).toBe('polite');
    expect(status?.textContent.trim()).toBe('');
  });
});
