export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where `v` sits between `from` and `to`, clamped to 0..1. */
export const range = (v: number, from: number, to: number) => clamp((v - from) / (to - from));

export const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Stable pseudo-random 0..1 for a grid position, so noise does not jump between frames. */
export const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
