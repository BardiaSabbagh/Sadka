/**
 * The pixel-and-letters fight shared by all the transitions between sections. Two colours are
 * mixed tile by tile: `from` (the section before) and `to` (the section after), which wins.
 */
import { site } from "@/content/site";
import { clamp, easeInOut, hash, lerp, prefersReducedMotion, range } from "@/lib/math";
import { pixelRatio } from "./canvas";

const LETTERS = `${site.nameEn} ${site.slogan} `;
const FONT = '"Handjet Variable"';

export const loadGlitchFont = () => document.fonts.load(`700 20px ${FONT}`).catch(() => undefined);

/** Counts up as time passes; the tiles blink on it. Stands still with reduced motion. */
export const glitchBeat = (now: number) => (prefersReducedMotion() ? 0 : Math.floor(now / 160));

/** Tile size in CSS pixels, rounded to whole canvas pixels so tiles meet without hairlines. */
export const snapCell = (size: number) => Math.round(size * pixelRatio()) / pixelRatio();

/** Tile size of the seams between sections: small, so there are a lot of them. */
export const seamCell = (screenWidth: number) => snapCell(screenWidth < 640 ? 11 : 15);

/** Share of one colour at a point between its first stray tile (0) and its victory (1). */
const mix = (t: number) => {
  const a = t ** 2.6;
  return a / (a + (1 - t) ** 2.6);
};

/** How far through the seam the two sides are equal. The rest is a long fade-out. */
const EVEN = 0.4;

/** Share of the second colour at a point of the seam, from its first row (0) to its last (1). */
const shareAt = (t: number) =>
  mix(t < EVEN ? (t / EVEN) * 0.5 : 0.5 + ((t - EVEN) / (1 - EVEN)) * 0.5);

/** How hard the colours fight there, 0 to 1. The line (line.ts) glitches just as hard. */
export const heatAt = (t: number) => {
  const share = shareAt(clamp(t));
  return 4 * share * (1 - share);
};

/** Smooth 1-D noise, so neighbouring lanes reach similar heights. */
const ridge = (x: number, seed: number) => {
  const i = Math.floor(x);
  return lerp(hash(i, seed), hash(i + 1, seed), easeInOut(x - i));
};
/** A little unevenness from lane to lane, -0.5 to 0.5. */
const uneven = (lane: number, seed: number) =>
  0.65 * ridge(lane / 12, seed) + 0.35 * ridge(lane / 4, seed + 9) - 0.5;

/** Which throw of the dice a tile is on. Tiles in the heat of the fight (1) throw more often. */
const throwOf = (beat: number, heat: number, lane: number, row: number) =>
  Math.floor(beat / lerp(16, 4, heat) + hash(lane, row));

const letterAt = (column: number, line: number) => LETTERS[(column + line * 5) % LETTERS.length];

function prepareText(ctx: CanvasRenderingContext2D, cell: number) {
  ctx.font = `700 ${cell * 0.95}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
}

export type Colors = {
  from: string;
  to: string;
  /** Letter colours on tiles of each side. */
  fromInk: string;
  toInk: string;
};

type Seam = Colors & {
  /** Tiles along the border, and rows of tiles before and after it. */
  lanes: number;
  before: number;
  after: number;
  cell: number;
  seed: number;
  /** The border stands upright, with `from` on its right. */
  sideways?: boolean;
};

/**
 * Draws the fight over the border between two sections: `from` rules at one end, `to` has won
 * at the other. Each section already shows its own colour, so only tiles on enemy ground are
 * painted. Pass the beat drawn last to repaint only the tiles that changed since.
 */
export function drawSeam(ctx: CanvasRenderingContext2D, s: Seam, beat: number, last: number | null) {
  const { lanes, before, cell, seed } = s;
  const rows = before + s.after;
  prepareText(ctx, cell);
  if (last === null) ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let lane = 0; lane < lanes; lane++) {
    const shift = uneven(lane, seed) * 0.08;
    for (let row = 0; row < rows; row++) {
      const t = clamp((row + 0.5) / rows + shift);
      const share = shareAt(t);
      const heat = 4 * share * (1 - share);
      const isTo = (at: number) =>
        hash(lane + throwOf(at, heat, lane, row + seed) * 13, row + seed) < share;

      const to = isTo(beat);
      if (last !== null && to === isTo(last)) continue;

      const column = s.sideways ? rows - 1 - row : lane;
      const line = s.sideways ? lane : row;
      const x = column * cell;
      const y = line * cell;
      if (last !== null) ctx.clearRect(x, y, cell, cell);

      const enemy = to === row < before;
      if (enemy) {
        ctx.fillStyle = to ? s.to : s.from;
        ctx.fillRect(x, y, cell, cell);
      }
      // Letters thin out towards both ends as well, so nothing stops at a line.
      const lettered =
        0.65 * range(t, 0.02, 0.3) * (1 - range(t, 0.45, 0.95)) * (to || enemy ? 1 : range(heat, 0.1, 0.8));
      if (hash(lane + 5, row + seed) < lettered) {
        ctx.fillStyle = to ? s.toInk : s.fromInk;
        ctx.fillText(letterAt(column, line), x + cell / 2, y + cell / 2);
      }
    }
  }
}

type Cover = Colors & { width: number; height: number; cell: number; seed: number };

/** Height of the mixed zone of a cover, in screens. */
const ZONE = 0.9;

/**
 * Draws the same fight over a whole screen. `grow` 0 to 1 brings tiles of both colours in from
 * the bottom until they cover everything; `fade` 0 to 1 takes them away again, `from` first.
 */
export function drawCover(
  ctx: CanvasRenderingContext2D,
  c: Cover,
  beat: number,
  grow: number,
  fade: number,
) {
  const { cell, seed } = c;
  ctx.clearRect(0, 0, c.width, c.height);
  if (grow === 0 || fade === 1) return;
  prepareText(ctx, cell);

  const rows = Math.ceil(c.height / cell);
  const remaining = 1 - mix(fade);
  const strength = fade > 0 ? lerp(0.72, 1, range(fade, 0, 0.8)) : lerp(0.5, 0.72, grow);

  for (let lane = 0; lane * cell < c.width; lane++) {
    const shift = uneven(lane, seed) * 0.15;
    for (let row = 0; row < rows; row++) {
      // Distance from the bottom, 0 to 1 plus the unevenness.
      const distance = (rows - row) / rows + shift;
      const covered = fade > 0 ? remaining : mix(clamp((grow * (1.1 + ZONE) - distance) / ZONE));
      const heat = 4 * covered * (1 - covered);
      const dice = throwOf(beat, heat, lane, row + seed) * 13;
      if (hash(lane + dice, row + seed) >= covered) continue;

      const to = hash(lane + dice, row + seed + 50) < strength;
      const x = lane * cell;
      const y = row * cell;
      ctx.fillStyle = to ? c.to : c.from;
      ctx.fillRect(x, y, cell, cell);
      if (hash(lane + 5, row + seed) < 0.55) {
        ctx.fillStyle = to ? c.toInk : c.fromInk;
        ctx.fillText(letterAt(lane, row), x + cell / 2, y + cell / 2);
      }
    }
  }
}
