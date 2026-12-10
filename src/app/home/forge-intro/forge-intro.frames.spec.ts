/// <reference types="node" />
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { FORGE_INTRO_FRAMES } from './forge-intro.frames';

type Framing = keyof typeof FORGE_INTRO_FRAMES.framings;

/** Most bytes each framing's frames may weigh together (openspec blacksmith-hero-intro, design §3). */
const BUDGET: Record<Framing, number> = { wide: 3_000_000, tall: 2_000_000 };

const FRAMINGS = Object.keys(FORGE_INTRO_FRAMES.framings) as Framing[];

function folder(framing: Framing): string {
  return resolve(process.cwd(), 'public', 'forge-intro', framing);
}

function frameFiles(framing: Framing): string[] {
  return readdirSync(folder(framing))
    .filter((file) => file.endsWith('.webp'))
    .sort();
}

/** Canvas size of a WebP file, read from its first chunk (VP8X, VP8L or VP8). */
function webpSize(bytes: Buffer): { width: number; height: number } {
  const chunk = bytes.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
  }
  return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
}

describe('FORGE_INTRO_FRAMES', () => {
  const { count, impacts, framings } = FORGE_INTRO_FRAMES;

  it('lands three blows in order, after the first frame and before the last', () => {
    expect(impacts).toHaveLength(3);
    impacts.forEach((frame, i) => {
      expect(Number.isInteger(frame)).toBe(true);
      expect(frame).toBeGreaterThan(i === 0 ? 0 : impacts[i - 1]);
      expect(frame).toBeLessThan(count - 1);
    });
  });

  describe.each(FRAMINGS)('%s framing', (framing) => {
    it('has one WebP file per frame, numbered from 000', () => {
      const expected = Array.from(
        { length: count },
        (_, i) => `${String(i).padStart(3, '0')}.webp`,
      );
      expect(frameFiles(framing)).toEqual(expected);
    });

    it('has frames of the recorded size', () => {
      for (const file of frameFiles(framing)) {
        const size = webpSize(readFileSync(resolve(folder(framing), file)));
        expect(size, file).toEqual(framings[framing]);
      }
    });

    it('stays within its weight budget', () => {
      const total = frameFiles(framing).reduce(
        (sum, file) => sum + statSync(resolve(folder(framing), file)).size,
        0,
      );
      expect(total).toBeLessThanOrEqual(BUDGET[framing]);
    });
  });
});
