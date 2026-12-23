/** Turns the logo, words and icons into cells for a PixelField. Browser only. */
import type { Cell } from "./PixelField";
import { ICON_COLS, ICON_ROWS, iconPixels, type IconName } from "./icons";
import { LOGO_BOX, LOGO_PATHS } from "./logo";

/** 5 × 7 capitals for the Latin wordmarks. Add a letter here before using it in a slogan. */
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  N: ["10001", "11001", "10101", "10101", "10011", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
};

export const GLYPH_ROWS = 7;

export const wordCols = (word: string) =>
  [...word].reduce((sum, ch) => sum + GLYPHS[ch][0].length + 1, -1);

/** A Latin word in the 5 × 7 face. `split` cuts every pixel into split² smaller ones. */
export function wordCells(word: string, x: number, y: number, cell: number, split = 1): Cell[] {
  const cells: Cell[] = [];
  const size = cell / split;
  let col = 0;
  for (const ch of word) {
    const rows = GLYPHS[ch];
    rows.forEach((row, r) => {
      [...row].forEach((bit, c) => {
        if (bit !== "1") return;
        for (let i = 0; i < split * split; i++) {
          cells.push({
            x: x + (col + c) * cell + (i % split) * size,
            y: y + r * cell + Math.floor(i / split) * size,
            size,
          });
        }
      });
    });
    col += rows[0].length + 1;
  }
  return cells;
}

/**
 * Samples anything drawn on a canvas into a grid. A cell is kept when at least
 * `threshold` of its area is painted.
 */
function sample(
  cols: number,
  rows: number,
  threshold: number,
  paint: (ctx: CanvasRenderingContext2D, detail: number) => void,
): [number, number][] {
  const detail = 6;
  const canvas = document.createElement("canvas");
  canvas.width = cols * detail;
  canvas.height = rows * detail;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  paint(ctx, detail);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const hits: [number, number][] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let sum = 0;
      for (let y = 0; y < detail; y++) {
        for (let x = 0; x < detail; x++) {
          sum += data[((row * detail + y) * canvas.width + col * detail + x) * 4 + 3];
        }
      }
      if (sum / (detail * detail * 255) >= threshold) hits.push([col, row]);
    }
  }
  return hits;
}

export const LOGO_COLS = 21;
export const LOGO_ROWS = Math.ceil((LOGO_COLS * LOGO_BOX.height) / LOGO_BOX.width);

/**
 * The logo mark in just under 200 cells. The gaps between its four pieces are thinner than
 * one cell, so each piece is sampled alone and gives up the cells that touch an earlier piece.
 */
export function logoCells(x: number, y: number, cell: number): Cell[] {
  const taken = new Set<string>();
  for (const path of LOGO_PATHS) {
    const piece = sample(LOGO_COLS, LOGO_ROWS, 0.5, (ctx, detail) => {
      const scale = (LOGO_COLS * detail) / LOGO_BOX.width;
      ctx.scale(scale, scale);
      ctx.translate(-LOGO_BOX.x, -LOGO_BOX.y);
      ctx.fill(new Path2D(path));
    }).filter(
      ([c, r]) =>
        ![[c, r], [c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].some((n) => taken.has(n.join())),
    );
    piece.forEach((p) => taken.add(p.join()));
  }
  return [...taken].map((key) => {
    const [c, r] = key.split(",").map(Number);
    return { x: x + c * cell, y: y + r * cell, size: cell };
  });
}

/** An icon centred on (cx, cy) that fits in a `size` square. */
export function iconCells(name: IconName, cx: number, cy: number, size: number): Cell[] {
  const cell = size / ICON_COLS;
  const left = cx - size / 2;
  const top = cy - (ICON_ROWS * cell) / 2;
  return iconPixels(name).map(([c, r]) => ({ x: left + c * cell, y: top + r * cell, size: cell }));
}

/** Persian text as pixels, right-aligned in the box. The font must already be loaded. */
export function textCells(
  text: string,
  box: { x: number; y: number; width: number; height: number },
  cell: number,
  fontFamily: string,
): Cell[] {
  const cols = Math.floor(box.width / cell);
  const rows = Math.floor(box.height / cell);
  return sample(cols, rows, 0.5, (ctx, detail) => {
    const width = cols * detail;
    const height = rows * detail;
    const font = (px: number) => `900 ${px}px ${fontFamily}`;
    let px = height * 0.66;
    ctx.font = font(px);
    px = Math.min(px, (px * width * 0.98) / ctx.measureText(text).width);
    ctx.font = font(px);
    ctx.direction = "rtl";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text, width, height * 0.7);
  }).map(([c, r]) => ({ x: box.x + c * cell, y: box.y + r * cell, size: cell }));
}
