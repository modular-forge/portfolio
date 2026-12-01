import { Localized } from '../projects/project';
import { CASES, DAY_TO_DAY, POSITIONS } from './experience.data';

function expectBothLanguages(text: Localized): void {
  expect(text.en.trim()).not.toBe('');
  expect(text.es.trim()).not.toBe('');
}

describe('experience data', () => {
  it('has the expense compensation case first and the critical upgrade second', () => {
    expect(CASES.map(({ title }) => title.en)).toEqual([
      'End-to-end expense compensation',
      'A critical upgrade on arrival',
    ]);
  });

  it('writes every text of the cases in English and Spanish', () => {
    for (const { client, title, context, problem, action, result } of CASES) {
      for (const text of [client, title, context, problem, action, result]) {
        expectBothLanguages(text);
      }
    }
  });

  it('describes the client only as an occupational health organisation', () => {
    for (const { client } of CASES) {
      expect(client.en).toContain('occupational health');
      expect(client.es).toContain('salud laboral');
    }
  });

  it('says the owner maintains the two apps alone, works with the team and helps colleagues', () => {
    for (const item of DAY_TO_DAY) expectBothLanguages(item);
    const english = DAY_TO_DAY.map(({ en }) => en).join(' ');
    expect(english).toContain('two mobile apps on my own');
    expect(english).toContain('large features');
    expect(english).toContain('colleagues');
  });

  it('lists the positions most recent first, each ending after it starts', () => {
    expect(POSITIONS.map(({ employer }) => employer)).toEqual(['NTT DATA', 'NTT DATA', 'CETEM']);
    expect(POSITIONS[0].to).toBeNull();
    for (const [index, position] of POSITIONS.entries()) {
      expectBothLanguages(position.role);
      if (position.to !== null) expect(position.to).toBeGreaterThanOrEqual(position.from);
      const next = POSITIONS[index + 1];
      if (next) expect(next.from).toBeLessThanOrEqual(position.from);
    }
  });
});
