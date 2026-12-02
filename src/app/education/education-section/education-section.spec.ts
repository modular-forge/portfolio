import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EducationSection } from './education-section';

async function render(locale = 'en'): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  const fixture = TestBed.createComponent(EducationSection);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

function text(element: Element | null | undefined): string {
  return element?.textContent.replace(/\s+/g, ' ').trim() ?? '';
}

describe('EducationSection', () => {
  it('is a section reachable at #education and labelled by its heading', async () => {
    const section = (await render()).querySelector('section')!;
    const heading = section.querySelector('h2')!;

    expect(section.id).toBe('education');
    expect(text(heading)).toBe('Education');
    expect(section.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(text(section.querySelector('.section-intro'))).toBe(
      'Where I studied, the languages I speak and the technologies I work with.',
    );
  });

  it('lists the studies as an ordered list with their years marked up', async () => {
    const items = Array.from((await render()).querySelectorAll('.studies ol > li'));

    expect(items.map((item) => text(item))).toEqual([
      "2017 — 2021 Bachelor's Degree in Computer Engineering Catholic University of Murcia (UCAM)",
      '2015 — 2017 Higher Vocational Degree in Networked Computer Systems Administration IES Las Espeñetas, Orihuela',
    ]);
    expect(items[0].querySelector('time')?.getAttribute('datetime')).toBe('2017');
  });

  it('writes the studies and languages in the build language', async () => {
    const section = await render('es');

    expect(text(section.querySelector('.studies li .title'))).toBe(
      'Grado en Ingeniería Informática',
    );
    expect(Array.from(section.querySelectorAll('.languages li'), (li) => text(li))).toEqual([
      'Español · nativo',
      'Inglés · B2',
    ]);
  });

  it('summarises the stack with its two key pairs in bold', async () => {
    const summary = (await render()).querySelector('.summary')!;

    expect(text(summary)).toBe(
      'I work with Angular and TypeScript on the web and with Ionic and Capacitor in the apps.',
    );
    expect(Array.from(summary.querySelectorAll('strong'), (s) => text(s))).toEqual([
      'Angular and TypeScript',
      'Ionic and Capacitor',
    ]);
  });

  it('groups the technologies by area under level-four headings', async () => {
    const groups = Array.from((await render()).querySelectorAll('.group'));

    expect(groups.map((group) => text(group.querySelector('h4')))).toEqual([
      'Front end and mobile',
      'Back end',
      'Data and cloud',
      'Generative AI',
      'Tools',
    ]);
    const backEnd = Array.from(groups[1].querySelectorAll('li'), (li) => text(li));
    expect(backEnd).toEqual(['.NET', 'Visual Basic', 'REST APIs', 'SOAP']);
  });

  it('uses level-three headings for studies, languages and technical background', async () => {
    const headings = Array.from((await render()).querySelectorAll('h3'), (h) => text(h));

    expect(headings).toEqual(['Studies', 'Languages', 'Technical background']);
  });
});
