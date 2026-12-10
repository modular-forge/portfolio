import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(Home);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Home', () => {
  it('opens with the eyebrow giving location and work mode', async () => {
    const eyebrow = (await render()).querySelector('.eyebrow');
    expect(eyebrow?.textContent.trim()).toBe('Orihuela, Spain · remote or hybrid');
  });

  it('has one level-one heading that reads as one sentence', async () => {
    const headings = (await render()).querySelectorAll('h1');
    expect(headings).toHaveLength(1);
    expect(headings[0].querySelector('.visually-hidden')).not.toBeNull();

    // What assistive technology reads: the visible words are aria-hidden.
    const spoken = [...headings[0].childNodes]
      .filter((node) => !(node instanceof HTMLElement && node.getAttribute('aria-hidden')))
      .map((node) => node.textContent)
      .join('')
      .trim();
    expect(spoken).toBe('I build mobile and full-stack apps with Angular, from idea to store.');
  });

  it('shows the heading word by word, with the closing words emphasised', async () => {
    const words = [...(await render()).querySelectorAll('h1 [aria-hidden] .word')];
    expect(words.map((word) => word.textContent.trim()).join(' ')).toBe(
      'I build mobile and full-stack apps with Angular, from idea to store.',
    );
    const emphasised = words.filter((word) => word.classList.contains('emphasis'));
    expect(emphasised.map((word) => word.textContent.trim())).toEqual([
      'from',
      'idea',
      'to',
      'store.',
    ]);
    expect(words[3].getAttribute('style')).toContain('--rise-index: 3');
  });

  it('introduces the owner by name and says what job is sought', async () => {
    const lead = (await render()).querySelector('.lead');
    expect(lead?.querySelector('strong')?.textContent).toBe('Jesús García Pérez');
    expect(lead?.textContent).toContain("I'm Jesús García Pérez");
    expect(lead?.textContent).toContain('remotely or hybrid near Orihuela');
  });

  it('links the projects it mentions to the projects section', async () => {
    const link = (await render()).querySelector<HTMLAnchorElement>('.lead a')!;

    expect(link.textContent.trim()).toBe("the projects I've built");
    expect(link.getAttribute('href')).toBe('/#projects');
  });

  it('links the real cases it mentions to the experience section', async () => {
    const link = (await render()).querySelectorAll<HTMLAnchorElement>('.lead a')[1];

    expect(link.textContent.trim()).toBe("how I've worked on real cases");
    expect(link.getAttribute('href')).toBe('/#experience');
  });

  it('links how to reach the owner to the contact section', async () => {
    const link = (await render()).querySelectorAll<HTMLAnchorElement>('.lead a')[2];

    expect(link.textContent.trim()).toBe('how to reach me');
    expect(link.getAttribute('href')).toBe('/#contact');
  });

  it('shows the experience section after the hero, then the projects section', async () => {
    const home = await render();

    expect(home.querySelector('.hero + app-experience-section #experience')).not.toBeNull();
    expect(
      home.querySelector('app-experience-section + app-education-section #education'),
    ).not.toBeNull();
    expect(
      home.querySelector('app-education-section + app-projects-section #projects'),
    ).not.toBeNull();
    expect(
      home.querySelector('app-projects-section + app-contact-section #contact'),
    ).not.toBeNull();
  });

  it('shows the portrait with a description that names the owner', async () => {
    const img = (await render()).querySelector('img');
    expect(img?.getAttribute('alt')).toContain('Jesús García Pérez');
    expect(img?.getAttribute('src')).toBe('portrait/jesus-garcia-perez-584.webp');
    expect(img?.getAttribute('srcset')).toContain('portrait/jesus-garcia-perez-336.webp 336w');
    // Space reserved before the image loads (4:5).
    expect(img?.getAttribute('width')).toBe('584');
    expect(img?.getAttribute('height')).toBe('730');
    expect(img?.getAttribute('fetchpriority')).toBe('high');
    // Desktop column (340 px minus the frame offset), capped portrait on tablets, full width on phones.
    expect(img?.getAttribute('sizes')).toBe(
      '(min-width: 64rem) 326px, (min-width: 25rem) 340px, calc(100vw - 54px)',
    );
  });
});
