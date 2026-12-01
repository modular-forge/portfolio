import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CASES, DAY_TO_DAY } from '../experience.data';
import { ExperienceSection } from './experience-section';

async function render(locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const fixture = TestBed.createComponent(ExperienceSection);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('ExperienceSection', () => {
  it('is a section reachable at #experience and labelled by its heading', async () => {
    const section = (await render()).querySelector('section')!;
    const heading = section.querySelector('h2')!;

    expect(section.id).toBe('experience');
    expect(text(heading)).toBe('Experience');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(text(section.querySelector('.section-intro'))).toBe(
      'Real cases: the context, the problem, what I did and the result.',
    );
  });

  it('shows each case with where it happened, its heading and four labelled parts', async () => {
    const cases = (await render()).querySelectorAll('article.case');

    expect(cases).toHaveLength(2);
    const [first] = Array.from(cases);
    expect(text(first.querySelector('.case-eyebrow'))).toBe(
      'NTT DATA · client: an occupational health organisation',
    );
    expect(text(first.querySelector('h3'))).toBe('End-to-end expense compensation');
    expect(Array.from(first.querySelectorAll('dt'), (dt) => text(dt))).toEqual([
      'Context',
      'Problem',
      'What I did',
      'Result',
    ]);
    expect(Array.from(first.querySelectorAll('dd'), (dd) => text(dd))).toEqual([
      CASES[0].context.en,
      CASES[0].problem.en,
      CASES[0].action.en,
      CASES[0].result.en,
    ]);
  });

  it('shows the critical upgrade as the second case', async () => {
    const second = (await render()).querySelectorAll('article.case')[1];

    expect(text(second.querySelector('h3'))).toBe('A critical upgrade on arrival');
    expect(text(second.querySelectorAll('dd')[3])).toBe(CASES[1].result.en);
  });

  it('writes the cases and the day to day in the build language', async () => {
    const section = await render('es');

    expect(text(section.querySelector('article.case h3'))).toBe(CASES[0].title.es);
    expect(Array.from(section.querySelectorAll('.day-to-day li'), (li) => text(li))).toEqual(
      DAY_TO_DAY.map(({ es }) => es),
    );
  });

  it('lists the day to day under its own heading', async () => {
    const block = (await render()).querySelector('.day-to-day')!;

    expect(text(block.querySelector('h3'))).toBe('Day to day');
    expect(block.querySelectorAll('ul > li')).toHaveLength(DAY_TO_DAY.length);
  });

  it('shows the career as an ordered list, most recent first, with the years marked up', async () => {
    const items = Array.from((await render()).querySelectorAll('.timeline ol > li'));

    expect(items.map((item) => text(item))).toEqual([
      '2023 — now Full-stack developer · NTT DATA',
      '2023 Front-end developer · NTT DATA',
      '2021 — 2022 Full-stack developer · CETEM',
    ]);
    expect(items[2].querySelectorAll('time')).toHaveLength(2);
    expect(items[2].querySelector('time')?.getAttribute('datetime')).toBe('2021');
  });
});
