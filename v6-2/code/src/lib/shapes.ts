import { emblems, type EmblemName } from "./emblems";
import { LOGO_PATHS, LOGOTYPE_MARK, LOGOTYPE_VIEWBOX, LOGOTYPE_WORD } from "./logo";

/** Something the sculpture can be cut from: an outline drawn inside `box` (x, y, width, height). */
export type Shape = {
  box: [number, number, number, number];
  draw: (ctx: CanvasRenderingContext2D) => void;
};

const drawMark = (ctx: CanvasRenderingContext2D) => LOGO_PATHS.forEach((d) => ctx.fill(new Path2D(d)));

const mark: Shape = { box: [150, 112, 296, 380], draw: drawMark };

export const logotype: Shape = {
  box: LOGOTYPE_VIEWBOX.split(" ").map(Number) as Shape["box"],
  draw: (ctx) => {
    const [x, y, scale] = LOGOTYPE_MARK.match(/-?[\d.]+/g)!.map(Number);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawMark(ctx);
    ctx.restore();
    ctx.fill(new Path2D(LOGOTYPE_WORD));
  },
};

const emblem = (name: EmblemName): Shape => {
  const { shape, cuts } = emblems[name] as { shape: string; cuts?: string };
  return {
    box: [1, 1, 22, 22],
    draw: (ctx) => {
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.fill(new Path2D(shape));
      ctx.stroke(new Path2D(shape));
      if (!cuts) return;
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 0.9;
      ctx.stroke(new Path2D(cuts));
      ctx.globalCompositeOperation = "source-over";
    },
  };
};

export type ShapeName = "mark" | "logotype" | EmblemName;

export const shapeOf = (name: ShapeName): Shape =>
  name === "mark" ? mark : name === "logotype" ? logotype : emblem(name);

export type Slab = { top: number; bottom: number; pieces: [number, number][] };

/** Cuts a shape into `count` level slabs. Heights run from -0.5 to 0.5, widths are in the same unit. */
export function slice({ box: [x, y, w, h], draw }: Shape, count: number): Slab[] {
  const rows = count * 4;
  const unit = rows / h;
  const canvas = document.createElement("canvas");
  canvas.height = rows;
  canvas.width = Math.ceil(w * unit);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.scale(unit, unit);
  ctx.translate(-x, -y);
  draw(ctx);

  return Array.from({ length: count }, (_, i) => {
    const row = ctx.getImageData(0, i * 4 + 2, canvas.width, 1).data;
    const pieces: [number, number][] = [];
    let start = -1;
    for (let c = 0; c <= canvas.width; c++) {
      const filled = c < canvas.width && row[c * 4 + 3] > 127;
      if (filled && start < 0) start = c;
      if (!filled && start >= 0) {
        if (c - start > 1) pieces.push([(start - canvas.width / 2) / rows, (c - canvas.width / 2) / rows]);
        start = -1;
      }
    }
    return { top: i / count - 0.5, bottom: (i + 0.74) / count - 0.5, pieces };
  });
}
