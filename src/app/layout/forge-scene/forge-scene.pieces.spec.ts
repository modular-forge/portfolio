/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { FORGE_SCENE_PIECES } from './forge-scene.pieces';

/** Most bytes one theme's 2x set may weigh (openspec footer-forge-render, design §4). */
const BUDGET = 150_000;

const THEMES = ['dark', 'light'] as const;

const ROOT = resolve(process.cwd(), 'public', 'forge-scene');

function file(theme: (typeof THEMES)[number], name: string, width: number): string {
  return resolve(ROOT, theme, `${name}-${width}.webp`);
}

/**
 * Canvas size and transparency of a WebP with an alpha channel, read from its VP8X header; null
 * for a WebP without one (no extended header, so no transparency).
 */
function webpCanvas(bytes: Buffer): { width: number; height: number; alpha: boolean } | null {
  if (bytes.toString('ascii', 12, 16) !== 'VP8X') return null;
  return {
    width: 1 + bytes.readUIntLE(24, 3),
    height: 1 + bytes.readUIntLE(27, 3),
    alpha: (bytes[20] & 0x10) !== 0,
  };
}

describe('FORGE_SCENE_PIECES', () => {
  it('lists the six pieces in page order', () => {
    expect(FORGE_SCENE_PIECES.map((piece) => piece.name)).toEqual([
      'cabinet',
      'coal',
      'forge',
      'anvil',
      'workbench',
      'tub',
    ]);
  });

  it('anchors the glow and steam inside their piece', () => {
    for (const { name, anchor } of FORGE_SCENE_PIECES) {
      if (anchor === null) continue;
      for (const value of [anchor.x, anchor.y]) {
        expect(value, name).toBeGreaterThanOrEqual(0);
        expect(value, name).toBeLessThanOrEqual(100);
      }
    }
  });

  it('keeps one folder per theme and nothing else', () => {
    expect(readdirSync(ROOT).sort()).toEqual([...THEMES]);
  });

  describe.each(THEMES)('%s theme', (theme) => {
    it('holds only the pieces in the data, so no stale image ships', () => {
      const expected = FORGE_SCENE_PIECES.flatMap(({ name, width }) => [
        `${name}-${width}.webp`,
        `${name}-${width * 2}.webp`,
      ]).sort();
      expect(readdirSync(resolve(ROOT, theme)).sort()).toEqual(expected);
    });

    it('has every piece at 1x and 2x, transparent, at the recorded size', () => {
      for (const { name, width, height } of FORGE_SCENE_PIECES) {
        for (const k of [1, 2]) {
          const path = file(theme, name, width * k);
          expect(existsSync(path), path).toBe(true);
          expect(webpCanvas(readFileSync(path)), path).toEqual({
            width: width * k,
            height: height * k,
            alpha: true,
          });
        }
      }
    });

    it('keeps its 2x set within the weight budget', () => {
      const total = FORGE_SCENE_PIECES.reduce(
        (sum, { name, width }) => sum + statSync(file(theme, name, width * 2)).size,
        0,
      );
      expect(total).toBeLessThanOrEqual(BUDGET);
    });
  });
});
