"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { prefersReducedMotion } from "@/lib/math";
import { fitCanvas, trackPointer } from "@/lib/pixels/canvas";
import { PixelField } from "@/lib/pixels/PixelField";
import { GLYPH_ROWS, wordCells, wordCols } from "@/lib/pixels/shapes";
import styles from "./Contact.module.css";

/** Full-width SADKA in the same living pixels as the hero. */
export function Wordmark() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const field = new PixelField(prefersReducedMotion());
    let ctx: CanvasRenderingContext2D;
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let level = 0;

    const build = () => {
      width = el.clientWidth;
      const cell = width / wordCols(site.nameEn);
      height = cell * GLYPH_ROWS;
      el.style.height = `${height}px`;
      field.pointerRadius = Math.max(36, cell * 1.6);
      field.setGroups([wordCells(site.nameEn, 0, 0, cell, 2)]);
      ctx = fitCanvas(el, width, height);
    };

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      level = Math.min(1, level + dt / 1800);
      field.setLevel(0, level);
      field.update(now, dt);
      ctx.clearRect(0, 0, width, height);
      field.draw(ctx);
      raf = requestAnimationFrame(tick);
    };

    build();
    const resize = new ResizeObserver(() => {
      if (el.clientWidth !== width) build();
    });
    resize.observe(el);
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    observer.observe(el);
    const untrack = trackPointer(el, field, (x, y) => {
      const box = el.getBoundingClientRect();
      return { x: x - box.left, y: y - box.top };
    });
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      observer.disconnect();
      untrack();
    };
  }, []);

  return <canvas ref={canvas} className={styles.wordmark} aria-hidden="true" />;
}
