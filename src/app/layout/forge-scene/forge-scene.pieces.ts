// Written by scripts/forge-intro/footer.py from the render: do not edit by hand.

/**
 * The footer scene's pieces, in page order. Each is rendered for both themes at 1x and 2x its
 * width: `public/forge-scene/<theme>/<name>-<width>.webp` and `...-<2 x width>.webp`. `anchor` is
 * where its glow or steam sits, in percent of the image from the top left, or null for none.
 */
export const FORGE_SCENE_PIECES = [
  { name: 'cabinet', width: 124, height: 213, anchor: null },
  { name: 'coal', width: 152, height: 72, anchor: { x: 52.4, y: 39.8 } },
  { name: 'forge', width: 193, height: 299, anchor: { x: 50, y: 50.3 } },
  { name: 'anvil', width: 139, height: 155, anchor: { x: 57, y: 13.3 } },
  { name: 'workbench', width: 260, height: 223, anchor: null },
  { name: 'tub', width: 111, height: 93, anchor: { x: 50, y: 27.9 } },
] as const;
