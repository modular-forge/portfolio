// Written by scripts/forge-intro/render.py from the render: do not edit by hand.

/**
 * The forge intro's frame sequences: frame `i` of a framing is
 * `public/forge-intro/<framing>/<i, three digits>.webp`.
 */
export const FORGE_INTRO_FRAMES = {
  /** Frames in each sequence; the first and the last show the same rest pose. */
  count: 72,
  /** Frames where the hammer lands, in order; each one shows the next phrase of the heading. */
  impacts: [16, 29, 46],
  /** Size of each framing's frames, in pixels. */
  framings: {
    wide: { width: 1280, height: 720 },
    tall: { width: 540, height: 960 },
  },
} as const;
