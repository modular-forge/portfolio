import { Localized } from '../projects/project';
import { LANGUAGES, STACK_SUMMARY, STUDIES, TECHNOLOGY_GROUPS } from './education.data';

function expectBothLanguages(text: Localized): void {
  expect(text.en.trim()).not.toBe('');
  expect(text.es.trim()).not.toBe('');
}

describe('education data', () => {
  it('lists the studies most recent first, each ending after it starts', () => {
    expect(STUDIES.map(({ title }) => title.en)).toEqual([
      "Bachelor's Degree in Computer Engineering",
      'Higher Vocational Degree in Networked Computer Systems Administration',
    ]);
    for (const [index, study] of STUDIES.entries()) {
      expectBothLanguages(study.title);
      expectBothLanguages(study.school);
      expect(study.to).toBeGreaterThanOrEqual(study.from);
      const next = STUDIES[index + 1];
      if (next) expect(next.from).toBeLessThanOrEqual(study.from);
    }
  });

  it('gives each language its level in English and Spanish', () => {
    expect(LANGUAGES.map(({ name, level }) => `${name.en} · ${level.en}`)).toEqual([
      'Spanish · native',
      'English · B2',
    ]);
    for (const { name, level } of LANGUAGES) {
      expectBothLanguages(name);
      expectBothLanguages(level);
    }
  });

  it('summarises the stack in both languages, with emphasised parts', () => {
    for (const parts of [STACK_SUMMARY.en, STACK_SUMMARY.es]) {
      expect(
        parts
          .map(({ text }) => text)
          .join('')
          .trim(),
      ).not.toBe('');
      expect(parts.filter(({ strong }) => strong)).toHaveLength(2);
    }
  });

  it('groups the technologies by area in display order, each non-empty and without repeats', () => {
    expect(TECHNOLOGY_GROUPS.map(({ title }) => title.en)).toEqual([
      'Front end and mobile',
      'Back end',
      'Data and cloud',
      'Generative AI',
      'Tools',
    ]);
    const all = TECHNOLOGY_GROUPS.flatMap(({ technologies }) => technologies);
    expect(new Set(all).size).toBe(all.length);
    for (const { title, technologies } of TECHNOLOGY_GROUPS) {
      expectBothLanguages(title);
      expect(technologies.length).toBeGreaterThan(0);
    }
  });
});
