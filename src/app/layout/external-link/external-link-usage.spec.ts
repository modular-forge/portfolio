import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from '../../home/home';
import { ProjectDetail } from '../../projects/project-detail/project-detail';
import { isProject } from '../../projects/entry';
import { ENTRIES } from '../../projects/projects.data';
import { SiteFooter } from '../site-footer/site-footer';
import { NEW_TAB_NOTE_ID } from './external-link';

const PROJECTS = ENTRIES.filter(isProject);

/** A project with every kind of external link, so the detail page shows them all. */
const EVERY_LINK = {
  ...PROJECTS[0],
  links: {
    web: 'https://example.com',
    android: 'https://play.google.com/store/apps/details?id=dev.example',
    ios: 'https://apps.apple.com/app/id123456789',
    code: 'https://github.com/example/app',
  },
} as const;

async function render(component: Type<unknown>, inputs: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a'));
}

function expectExternalLinksOpenANewTab(links: HTMLAnchorElement[]): void {
  const external = links.filter((link) => link.getAttribute('href')?.startsWith('http'));
  expect(external.length).toBeGreaterThan(0);
  for (const link of external) {
    const where = link.getAttribute('href');
    expect(link.getAttribute('target'), where ?? '').toBe('_blank');
    expect(link.getAttribute('rel'), where ?? '').toBe('noopener noreferrer');
    expect(link.getAttribute('aria-describedby'), where ?? '').toBe(NEW_TAB_NOTE_ID);
  }
}

function expectOtherLinksStay(links: HTMLAnchorElement[]): void {
  for (const link of links.filter((a) => !a.getAttribute('href')?.startsWith('http'))) {
    expect(link.hasAttribute('target'), link.getAttribute('href') ?? '').toBe(false);
  }
}

describe('external links across the site', () => {
  it('open a new tab on the home page, while internal and mail links stay', async () => {
    const links = await render(Home);

    expectExternalLinksOpenANewTab(links);
    expectOtherLinksStay(links);
  });

  it('open a new tab on a project page with a website, code, store links and a video', async () => {
    const links = await render(ProjectDetail, { project: EVERY_LINK });

    // The four links above and anvil's video in the gallery.
    expect(links.filter((a) => a.getAttribute('href')?.startsWith('http'))).toHaveLength(5);
    expectExternalLinksOpenANewTab(links);
    expectOtherLinksStay(links);
  });

  it('open a new tab in the footer, while the mail link stays', async () => {
    const links = await render(SiteFooter);

    expectExternalLinksOpenANewTab(links);
    expectOtherLinksStay(links);
  });
});
