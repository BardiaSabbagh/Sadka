"use client";

import { useEffect, useRef } from "react";
import { clamp, easeInOut, hash, prefersReducedMotion, range } from "@/lib/math";
import { shapeOf, slice, type ShapeName, type Slab } from "@/lib/shapes";
import styles from "./Sculpture.module.css";

type Props = {
  shape: ShapeName;
  slabs?: number;
  /** Thickness, as a part of the height. */
  depth?: number;
  /** The section it stands in: pale stone on navy, dark stone on cream. */
  on: "navy" | "cream";
  /** The slabs begin scattered and turn into place while the visitor scrolls past `[data-track]`. */
  assemble?: boolean;
  className?: string;
};

type Rgb = [number, number, number];
/** Shadow, light, and the mustard glow that comes from the right. */
const STONE: Record<Props["on"], [Rgb, Rgb, Rgb]> = {
  navy: [[16, 38, 48], [236, 225, 194], [209, 154, 42]],
  cream: [[0, 14, 22], [58, 78, 84], [209, 154, 42]],
};

const PITCH = 0.3; // seen slightly from above
const CAMERA = 4.2;
const SWAP = 1100; // milliseconds to turn into another shape

/** A shape cut into stone slabs that slowly turn around one axis. Drawn on a plain 2D canvas. */
export function Sculpture({ shape, slabs = 18, depth = 0.22, on, assemble = false, className }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  /** Lets a new shape take over inside the running animation. */
  const change = useRef<(next: ShapeName) => void>(null);
  const first = useRef(shape);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = prefersReducedMotion();
    const track = assemble ? el.closest<HTMLElement>("[data-track]") : null;
    const [dark, light, glow] = STONE[on];

    let from: Slab[] = [];
    let to = slice(shapeOf(first.current), slabs);
    const ratioOf = ({ box }: ReturnType<typeof shapeOf>) => box[2] / box[3];
    let ratio = ratioOf(shapeOf(first.current));
    let swapAt = -Infinity;
    let raf = 0;
    let visible = false;
    let mouse = 0;
    let lean = 0;

    const paint = (points: number[][], normal: [number, number], top: boolean) => {
      // Only faces turned to the viewer.
      let area = 0;
      points.forEach(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        area += x * ny - nx * y;
      });
      if (area <= 0) return;
      const lit = top ? 1 : clamp(0.08 + 0.68 * (normal[0] * -0.55 + normal[1] * 0.83));
      const warm = top ? 0.06 : clamp(normal[0] * 0.95 - 0.1) * 0.85;
      const rgb = dark.map((d, c) => {
        const stone = d + (light[c] - d) * lit;
        return Math.round(stone + (glow[c] - stone) * warm);
      });
      ctx.fillStyle = ctx.strokeStyle = `rgb(${rgb})`;
      ctx.beginPath();
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.fill();
      ctx.stroke(); // closes the hairline between two faces
    };

    const draw = (now: number) => {
      raf = 0;
      const W = el.width;
      const H = el.height;
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;

      const t = still ? 0 : now / 1000;
      let scatter = 0;
      if (track && !still) {
        const box = track.getBoundingClientRect();
        const way = range(-box.top, -window.innerHeight * 0.5, box.height - window.innerHeight * 1.15);
        scatter = 1 - easeInOut(way);
      }
      lean += (mouse - lean) * 0.06;
      const scale = Math.min((W * 0.84) / Math.max(ratio, 0.8), H * 0.74);
      const sinP = Math.sin(PITCH);
      const cosP = Math.cos(PITCH);
      const swap = still ? 1 : (now - swapAt) / SWAP;

      // From the bottom up: every slab covers a little of the one below it.
      for (let i = slabs - 1; i >= 0; i--) {
        const place = i / slabs;
        const turn = range(swap, place * 0.5, place * 0.5 + 0.5);
        const slab = (turn < 0.5 && from[i]) || to[i];
        const angle =
          -0.42 +
          Math.sin(t * 0.45) * 0.4 +
          Math.sin(t * 0.8 + i * 0.28) * 0.07 +
          lean * 0.7 +
          easeInOut(turn) * Math.PI * 2 +
          scatter * ((place - 0.5) * 5 + (hash(i, 7) - 0.5) * 2.4);
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        const slide = scatter * (hash(i, 3) - 0.5) * 0.5;

        const project = (x: number, y: number, z: number) => {
          const X = x * cos + z * sin + slide;
          const Z = z * cos - x * sin;
          const near = CAMERA / (CAMERA - (Z * cosP + y * sinP * -1));
          return [W / 2 + X * scale * near, H / 2 + (y * cosP + Z * sinP) * scale * near];
        };

        const d = depth / 2;
        [...slab.pieces]
          // The farther piece first; the far side is the one turned away by `sin`.
          .sort((a, b) => (b[0] + b[1] - a[0] - a[1]) * sin)
          .forEach(([x0, x1]) => {
            const corners = [
              [x0, -d],
              [x1, -d],
              [x1, d],
              [x0, d],
            ];
            const up = corners.map(([x, z]) => project(x, slab.top, z));
            const down = corners.map(([x, z]) => project(x, slab.bottom, z));
            const normals = [
              [0, -1],
              [1, 0],
              [0, 1],
              [-1, 0],
            ];
            normals.forEach(([nx, nz], s) => {
              const n = (s + 1) % 4;
              paint([up[n], up[s], down[s], down[n]], [nx * cos + nz * sin, nz * cos - nx * sin], false);
            });
            paint(up, [0, 0], true);
          });
      }
      if (visible && !still) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      raf ||= requestAnimationFrame(draw);
    };

    change.current = (next) => {
      from = to;
      to = slice(shapeOf(next), slabs);
      ratio = ratioOf(shapeOf(next));
      swapAt = performance.now();
      start();
    };

    const resize = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio, 2);
      el.width = Math.round(el.clientWidth * density);
      el.height = Math.round(el.clientHeight * density);
      start();
    });
    resize.observe(el);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    view.observe(el);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mouse = e.clientX / window.innerWidth - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [slabs, depth, on, assemble]);

  useEffect(() => {
    if (first.current === shape) return;
    first.current = shape;
    change.current?.(shape);
  }, [shape]);

  return <canvas ref={canvas} className={`${styles.canvas} ${className ?? ""}`} aria-hidden="true" />;
}
