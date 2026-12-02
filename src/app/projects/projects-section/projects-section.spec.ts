import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProjectsSection } from './projects-section';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ProjectsSection);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectsSection', () => {
  it('is a section reachable at #projects and labelled by its heading', async () => {
    const section = (await render()).querySelector('section')!;
    const heading = section.querySelector('h2')!;

    expect(section.id).toBe('projects');
    expect(heading.textContent.trim()).toBe('Projects');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
  });

  it('introduces the projects', async () => {
    const intro = (await render()).querySelector('.section-intro');

    expect(intro?.textContent.trim()).toBe('Products of my own, published or on their way.');
  });

  it('shows one card per project in the order of the list, in the carousel', async () => {
    const names = Array.from(
      (await render()).querySelectorAll('app-projects-carousel app-project-card h3'),
      (h) => h.textContent.trim(),
    );

    expect(names).toEqual(['anvil', 'ci-web', 'Dianto']);
  });
});
