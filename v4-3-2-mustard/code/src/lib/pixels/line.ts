/**
 * The line inside a pixel transition. It glitches exactly as hard as the colours around it fight:
 * it is cut into slices that jump out of place and turn into squares, each with a cream and a navy
 * ghost. It comes out of the pixels more broken than it went in.
 */
import type { Entry } from "@/components/Tree/measure";
import { clamp, hash, lerp, prefersReducedMotion } from "@/lib/math";
import { trace } from "@/lib/path";
import { heatAt } from "./glitch";
import { BIT, WEAR } from "./worn";

export type Point = {
  x: number;
  y: number;
  /** Across the line: the direction in which its slices jump. */
  nx: number;
  ny: number;
  /** How far along its way the line is here: down, or to the left. */
  far: number;
  /** How hard it glitches here, 0 to 1. */
  heat: number;
  /** Share of the line that stays broken here. */
  broken: number;
};

type Colors = { line: string; ghosts: readonly [string, string] };

/** Distance between two points of the line in pixels. */
const STEP = 3;
/** Farthest jump of a slice in pixels. */
const JUMP = 84;
/** Thickness of the line at rest and in the middle of the fight. */
const THIN = 3;
const THICK = 10;

/** Counts up as time passes; the slices move on it. Stands still with reduced motion. */
export const lineBeat = (now: number) => (prefersReducedMotion() ? 0 : Math.floor(now / 90));

/** Turns the entry's path into evenly spaced points. */
export function sampleLine({ d, way, from, to, wear }: Entry): Point[] {
  const { length: total, at } = trace(d);
  const steps = Math.ceil(total / STEP);
  const raw = Array.from({ length: steps + 1 }, (_, i) => at((total * i) / steps));
  return raw.map(({ x, y }, i) => {
    const a = raw[Math.max(0, i - 1)];
    const b = raw[Math.min(steps, i + 1)];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const through = clamp(((way === "down" ? y : x) - from) / (to - from));
    return {
      x,
      y,
      nx: (b.y - a.y) / length,
      ny: (a.x - b.x) / length,
      far: way === "down" ? y : -x,
      heat: heatAt(through),
      broken: lerp(WEAR[wear - 1], WEAR[wear], through),
    };
  });
}

/**
 * Draws the first `count` points as they look on this beat. The harder the fight, the more slices
 * are squares instead of a line; the share that stays so at the end goes on in worn.ts.
 */
export function drawLine(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  count: number,
  beat: number,
  middle: number,
  colors: Colors,
) {
  const stroke = (from: number, to: number, shift: number, color: string, width: number) => {
    ctx.beginPath();
    for (let i = from; i <= to; i++) {
      const { x, y, nx, ny } = points[i];
      ctx.lineTo(x + nx * shift, y + ny * shift);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  /** The same slice as squares on the grid of the line; some of them jump on their own. */
  const squares = (from: number, to: number, shift: number, color: string, size: number, dice: number) => {
    ctx.fillStyle = color;
    let last = "";
    for (let i = from; i <= to; i++) {
      const { x, y, nx, ny, heat } = points[i];
      const column = Math.round((x + nx * shift - middle) / size);
      const row = Math.floor((y + ny * shift) / size);
      const cell = `${column} ${row}`;
      if (cell === last) continue;
      last = cell;
      const luck = hash(column + dice, row);
      if (luck < 0.1 + 0.15 * heat) continue; // a hole
      const alone = luck > 1 - 0.45 * heat ? Math.round((hash(row, column + dice) - 0.5) * 8 * heat) : 0;
      const left = middle + (column - 0.5 + alone * Math.round(Math.abs(nx))) * size;
      const top = (row + alone * Math.round(Math.abs(ny))) * size;
      ctx.fillRect(left, top, size, size);
    }
  };

  for (let from = 0, slice = 0; from < count - 1; slice++) {
    const to = Math.min(from + 3 + Math.floor(hash(slice, 7) * 10), count - 1);
    const { heat, broken } = points[from];
    // Every slice has its own rhythm, so they never all jump at once.
    const dice = Math.floor(beat / (1 + Math.floor(hash(slice, 3) * 4)) + hash(slice, 4)) * 17;
    const torn = hash(slice + dice, 11) < heat * 0.9;
    const shift = torn ? (hash(slice + dice, 23) * 2 - 1) * JUMP * heat : 0;

    if (hash(slice, 41) < broken + heat * 0.8) {
      const size = heat > 0.3 && hash(slice + dice, 53) < 0.55 ? BIT * 2 : BIT;
      if (torn) {
        squares(from, to, shift - size, colors.ghosts[0], size, dice);
        squares(from, to, shift + size, colors.ghosts[1], size, dice);
      }
      squares(from, to, shift, colors.line, size, dice);
    } else {
      const width = lerp(THIN, THICK, heat);
      if (torn) {
        stroke(from, to, shift - width * 0.9, colors.ghosts[0], width);
        stroke(from, to, shift + width * 0.9, colors.ghosts[1], width);
      }
      stroke(from, to, shift, colors.line, width);
    }
    from = to;
  }
}
