"use client";

import { useEffect, useRef } from "react";
import { fitCanvas } from "@/lib/pixels/canvas";
import { drawSeam, glitchBeat, loadGlitchFont, seamCell, type Colors } from "@/lib/pixels/glitch";
import { useViewFrame } from "@/lib/useViewFrame";
import styles from "./PixelSeam.module.css";

type Props = Colors & {
  /** Any number; gives each seam its own pattern. */
  seed: number;
  /** For a section that enters from the left: the seam stands upright on its right edge. */
  sideways?: boolean;
};

/**
 * Pixel transition into a section: the colours of the section before and of this one fight
 * over the border, and the last strays fade out deep inside this section, behind its content.
 *
 * Render it inside the section it leads into, which needs `position: relative` and
 * `isolation: isolate`. It also covers the last var(--seam) of the section before; leave that
 * room free there, or put a SeamRoom in between.
 */
export function PixelSeam({ seed, sideways = false, ...colors }: Props) {
  const band = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((beat: number) => void) | null>(null);
  const { from, to, fromInk, toInk } = colors;

  useEffect(() => {
    const el = band.current!;
    const build = () => {
      const section = el.offsetParent as HTMLElement | null;
      if (!section || !el.offsetWidth) return;
      const length = sideways ? el.offsetWidth : el.offsetHeight;
      const outside = sideways ? el.offsetLeft + length - section.clientWidth : -el.offsetTop;

      const cell = seamCell(window.innerWidth);
      const before = Math.floor(outside / cell);
      const after = Math.floor((length - outside) / cell);
      const lanes = Math.ceil((sideways ? el.offsetHeight : el.offsetWidth) / cell);
      const rows = before + after;

      // Whole tiles on both sides, so a tile edge always lands on the border.
      const { style } = canvas.current!;
      const width = (sideways ? rows : lanes) * cell;
      const height = (sideways ? lanes : rows) * cell;
      style.width = `${width}px`;
      style.height = `${height}px`;
      style.left = `${sideways ? length - outside - after * cell : 0}px`;
      style.top = `${sideways ? 0 : outside - before * cell}px`;

      const ctx = fitCanvas(canvas.current!, width, height);
      const seam = { from, to, fromInk, toInk, seed, sideways, cell, lanes, before, after };
      let last: number | null = null;
      draw.current = (beat) => {
        if (beat !== last) drawSeam(ctx, seam, beat, last);
        last = beat;
      };
      draw.current(glitchBeat(performance.now()));
    };
    const resize = new ResizeObserver(build);
    loadGlitchFont().then(() => canvas.current && resize.observe(el));
    return () => resize.disconnect();
  }, [from, to, fromInk, toInk, seed, sideways]);

  useViewFrame(band, (_, now) => draw.current?.(glitchBeat(now)));

  return (
    <div
      ref={band}
      className={sideways ? styles.upright : styles.band}
      data-seam={sideways ? "side" : "above"} // components/Tree looks for it
      aria-hidden="true"
    >
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  );
}

/** Empty room for a seam, in the colour of the section before it. */
export function SeamRoom({ color }: { color: string }) {
  return <div className={styles.room} style={{ background: color }} aria-hidden="true" />;
}
