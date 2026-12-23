"use client";

import { useEffect, useRef, type RefObject } from "react";
import { fitCanvas } from "@/lib/pixels/canvas";
import { drawLine, lineBeat, sampleLine } from "@/lib/pixels/line";
import { useViewFrame } from "@/lib/useViewFrame";
import type { Entry } from "./measure";
import styles from "./Tree.module.css";

type Props = {
  entry: Entry;
  /** How far the line has come; see Tree.tsx. */
  reach: RefObject<number>;
};

/** Room around the line for the pieces that jump out of it. */
const MARGIN = 110;

/** The line on its way through the pixels, where it glitches (lib/pixels/line.ts). */
export function Crossing({ entry, reach }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((now: number) => void) | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const points = sampleLine(entry);
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const left = Math.floor(Math.min(...xs)) - MARGIN;
    const top = Math.floor(Math.min(...ys)) - MARGIN;
    const width = Math.ceil(Math.max(...xs)) + MARGIN - left;
    const height = Math.ceil(Math.max(...ys)) + MARGIN - top;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });

    const look = getComputedStyle(el);
    const color = (name: string) => look.getPropertyValue(name).trim();
    const colors = { line: color("--accent"), ghosts: [color("--cream"), color("--navy")] as const };
    const ctx = fitCanvas(el, width, height);
    ctx.translate(-left, -top);

    let last = "";
    draw.current = (now) => {
      const next = points.findIndex((p) => p.far > reach.current);
      const count = next < 0 ? points.length : next;
      const beat = lineBeat(now);
      // Nothing new since the last frame.
      if (last === (last = `${count} ${beat}`)) return;
      ctx.clearRect(left, top, width, height);
      drawLine(ctx, points, count, beat, entry.middle, colors);
    };
    draw.current(performance.now());
  }, [entry, reach]);

  useViewFrame(canvas, (_, now) => draw.current?.(now));

  return <canvas ref={canvas} className={styles.crossing} aria-hidden="true" />;
}
