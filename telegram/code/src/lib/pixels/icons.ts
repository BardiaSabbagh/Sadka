/**
 * Pixel icons for the laptop slides, on a 24 × 20 grid.
 * Each step is [x, y, width, height]; a fifth value of 0 erases instead of filling.
 */
type Step = [x: number, y: number, w: number, h: number, fill?: 0];

export const ICON_COLS = 24;
export const ICON_ROWS = 20;

const steps = {
  browser: [
    [0, 1, 24, 18], [1, 5, 22, 13, 0], [2, 2, 2, 2, 0], [5, 2, 2, 2, 0], [8, 2, 13, 2, 0],
    [3, 7, 10, 5], [15, 7, 6, 2], [15, 10, 6, 2], [3, 14, 5, 2], [10, 14, 5, 2], [17, 14, 4, 2],
  ],
  play: [
    [0, 0, 24, 14], [1, 1, 22, 12, 0],
    [9, 3, 2, 8], [11, 4, 2, 6], [13, 5, 2, 4], [15, 6, 1, 2],
    [0, 16, 9, 2], [10, 16, 5, 2], [16, 16, 8, 2], [12, 15, 1, 5], [0, 19, 24, 1],
  ],
  chat: [
    [1, 0, 22, 15], [0, 1, 24, 13], [4, 15, 5, 2], [4, 17, 3, 2],
    [8, 3, 3, 1, 0], [13, 3, 3, 1, 0], [7, 4, 10, 3, 0], [8, 7, 8, 1, 0],
    [9, 8, 6, 1, 0], [10, 9, 4, 1, 0], [11, 10, 2, 1, 0],
  ],
  code: [
    [5, 3, 2, 2], [3, 5, 2, 2], [1, 7, 2, 2], [0, 9, 2, 2], [1, 11, 2, 2], [3, 13, 2, 2], [5, 15, 2, 2],
    [17, 3, 2, 2], [19, 5, 2, 2], [21, 7, 2, 2], [22, 9, 2, 2], [21, 11, 2, 2], [19, 13, 2, 2], [17, 15, 2, 2],
    [13, 2, 2, 4], [12, 6, 2, 4], [11, 10, 2, 4], [10, 14, 2, 4],
  ],
  stairs: [[18, 15, 6, 5], [12, 10, 5, 10], [6, 5, 5, 15], [0, 0, 5, 20]],
} satisfies Record<string, Step[]>;

export type IconName = keyof typeof steps;

/** Filled grid positions of an icon. */
export function iconPixels(name: IconName): [number, number][] {
  const filled = new Set<number>();
  for (const [x, y, w, h, fill] of steps[name] as Step[]) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const key = row * ICON_COLS + col;
        if (fill === 0) filled.delete(key);
        else filled.add(key);
      }
    }
  }
  return [...filled].map((key) => [key % ICON_COLS, Math.floor(key / ICON_COLS)]);
}
