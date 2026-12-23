"use client";

import { useEffect, useRef } from "react";
import { hash, prefersReducedMotion } from "@/lib/math";
import { fitCanvas } from "@/lib/pixels/canvas";
import styles from "./Work.module.css";

type Tile = { x: number; y: number; color: string; size: number; order: number };

/**
 * Covers an image with a dark, low-resolution mosaic of itself. While `revealed`, the tiles
 * clear outwards from the pointer; afterwards they close again.
 */
export function Mosaic({ src, revealed }: { src: string; revealed: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const open = useRef(revealed);
  const wake = useRef<() => void>(() => undefined);

  useEffect(() => {
    open.current = revealed;
    wake.current();
  }, [revealed]);

  useEffect(() => {
    const el = canvas.current!;
    const host = el.parentElement!;
    const image = new Image();
    let ctx: CanvasRenderingContext2D;
    let tiles: Tile[] = [];
    let cell = 12;
    let width = 0;
    let height = 0;
    let amount = 0;
    let raf = 0;
    let last = 0;
    const origin = { x: 0, y: 0 };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const reach = Math.hypot(width, height) * 1.25 * amount;
      for (const t of tiles) {
        const d = Math.hypot(t.x - origin.x, t.y - origin.y) + t.order * 140;
        if (amount === 1 || d < reach) continue;
        // Solid base so nothing leaks between the tiles.
        ctx.fillStyle = "#0d0809";
        ctx.fillRect(t.x, t.y, cell + 0.5, cell + 0.5);
        ctx.fillStyle = t.color;
        const inset = (cell - t.size) / 2;
        ctx.fillRect(t.x + inset, t.y + inset, t.size, t.size);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      const target = open.current ? 1 : 0;
      const step = prefersReducedMotion() ? 1 : dt / 650;
      amount = target > amount ? Math.min(1, amount + step) : Math.max(0, amount - step);
      draw();
      raf = amount === target ? 0 : requestAnimationFrame(tick);
    };
    wake.current = () => {
      if (raf || !tiles.length) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const build = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !image.naturalWidth) return;
      cell = width < 500 ? 9 : 12;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);

      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext("2d", { willReadFrequently: true })!;
      // Same crop as `object-fit: cover`.
      const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      sctx.drawImage(image, (cols - w) / 2, (rows - h) / 2, w, h);
      const { data } = sctx.getImageData(0, 0, cols, rows);

      tiles = Array.from({ length: cols * rows }, (_, i) => {
        const light = (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255;
        const tone = 26 + light * 78;
        const x = i % cols;
        const y = Math.floor(i / cols);
        return {
          x: x * cell,
          y: y * cell,
          color: `rgb(${tone + 8} ${tone * 0.82} ${tone * 0.82})`,
          size: cell * (0.16 + light * 0.72),
          order: hash(x, y),
        };
      });
      ctx = fitCanvas(el, width, height);
      draw();
      // Catch up if the cover was opened before the tiles existed.
      wake.current();
    };

    const onMove = (e: PointerEvent) => {
      if (amount > 0.6) return;
      const box = host.getBoundingClientRect();
      origin.x = e.clientX - box.left;
      origin.y = e.clientY - box.top;
    };

    const resize = new ResizeObserver(build);
    image.onload = () => resize.observe(host);
    image.src = src;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onMove);
    return () => {
      image.onload = null;
      cancelAnimationFrame(raf);
      resize.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onMove);
    };
  }, [src]);

  return <canvas ref={canvas} className={styles.mosaic} aria-hidden="true" />;
}
