/**
 * What the pixel transitions leave of the line: parts of it stay square after each one, until there
 * is nothing smooth left. `sampleLine` in line.ts does the same, moving, inside the pixels.
 */
import { clamp, hash } from "@/lib/math";
import { trace } from "@/lib/path";

/** Share of the line that is broken: before any transition, then after the first, second and third. */
export const WEAR = [0, 0.34, 0.68, 1];

/** Size of one square of the line; thinner branches have smaller ones. */
export const BIT = 7;
const SMALL_BIT = 5;
/** Distance between two points of a path in pixels. */
const STEP = 3;

/** One path in pieces, as SVG path data. */
export type Worn = {
  /** What is still a line, what has turned into squares, and the squares that came loose. */
  smooth: string;
  bits: string;
  loose: string;
  /** The room it takes, for the mask that uncovers it. */
  box: { x: number; y: number; width: number; height: number };
};

/** `middle` is the x of the line, so the squares of all its pieces share one grid. */
export function wearDown(d: string, wear: number, middle: number, seed: number, thin = false): Worn {
  const { length, at } = trace(d);
  const steps = Math.max(1, Math.ceil(length / STEP));
  const points = Array.from({ length: steps + 1 }, (_, i) => at((length * i) / steps));

  const size = thin ? SMALL_BIT : BIT;
  const share = WEAR[wear];
  const square = (column: number, row: number) =>
    `M${(middle + (column - 0.5) * size).toFixed(1)} ${(row * size).toFixed(1)}h${size}v${size}h${-size}z`;
  const worn = { smooth: "", bits: "", loose: "" };
  let last = "";

  for (let from = 0, run = 0; from < steps; run++) {
    const to = Math.min(from + 4 + Math.floor(hash(run, seed) * 15), steps);
    if (hash(run, seed + 40) >= share) {
      worn.smooth += points
        .slice(from, to + 1)
        .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join("");
    } else {
      for (let i = from; i <= to; i++) {
        const { x, y } = points[i];
        const column = Math.round((x - middle) / size);
        const row = Math.floor(y / size);
        const cell = `${column} ${row}`;
        if (cell === last) continue;
        last = cell;
        const luck = hash(column + seed, row + run);
        if (luck < 0.1 * share) continue; // a hole
        if (luck > 1 - 0.16 * share) {
          // Pushed one or two squares out of the line, across its direction.
          const next = points[Math.min(steps, i + 1)];
          const aside = (hash(row, column + seed) < 0.5 ? -1 : 1) * (luck > 1 - 0.05 * share ? 2 : 1);
          const down = Math.abs(next.y - y) >= Math.abs(next.x - x);
          worn.loose += down ? square(column + aside, row) : square(column, row + aside);
        } else {
          worn.bits += square(column, row);
        }
      }
    }
    from = to;
  }

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x = Math.min(...xs) - 30;
  const y = Math.min(...ys) - 30;
  return { ...worn, box: { x, y, width: Math.max(...xs) + 30 - x, height: Math.max(...ys) + 30 - y } };
}

/** Width and height of the squares a letter is made of, in units of its 24-unit drawing. */
const LETTER_BIT = 2;

/** The outline of a letter (lib/signs.ts) as squares. */
export function pixelLetter(d: string) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  const path = new Path2D(d);
  let squares = "";
  for (let y = 0; y < 24; y += LETTER_BIT) {
    for (let x = -2; x < 26; x += LETTER_BIT) {
      if (!ctx.isPointInPath(path, x + LETTER_BIT / 2, y + LETTER_BIT / 2, "evenodd")) continue;
      const left = clamp(x, -1, 25);
      squares += `M${left} ${y}H${clamp(x + LETTER_BIT, -1, 25)}v${LETTER_BIT}H${left}z`;
    }
  }
  return squares;
}
