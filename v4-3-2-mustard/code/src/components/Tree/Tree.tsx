"use client";

import { useEffect, useRef, useState } from "react";
import { clamp } from "@/lib/math";
import { trace } from "@/lib/path";
import { onTip, wake } from "@/lib/tip";
import { Crossing } from "./Crossing";
import { measure, NOTHING, SPLIT, wearShape, type Arrival, type Leaves, type Shape } from "./measure";
import { WornLines } from "./WornLines";
import styles from "./Tree.module.css";

/**
 * The part of the line that runs through one section. Put it first in a `position: relative` section
 * with the page gutter as side padding, and mark what it should reach:
 *
 *   data-branch         gets a branch; data-branch="twig" a thinner one
 *   data-loop           the line parts above it and closes again below it (phones: a branch)
 *   data-loop="held"    the same, with small branches that hold it on both sides
 *   data-fan            the line ends here, spreading over all of these (phones: a branch each)
 *   data-bud            inside any of them: the part whose middle the branch points at
 *
 * When the line arrives, the element gets data-grown="true" and a "grown" event. The looks are in
 * globals.css (.leaf, .bloom). The line enters and leaves every section at the same place, so the
 * sections join up: in the middle on wide screens, along the right edge on phones.
 *
 * A PixelSeam in the section is found by itself: Crossing.tsx draws the line through its pixels.
 * The section before the pixels says how its line `leaves`, so the two pieces meet.
 *
 * `wear` counts the pixel transitions the line has been through. Each one breaks it more, and after
 * the third it is nothing but squares (lib/pixels/worn.ts).
 */
export function Tree({ leaves, wear = 0 }: { leaves?: Leaves; wear?: 0 | 1 | 2 | 3 }) {
  const svg = useRef<SVGSVGElement>(null);
  const out = useRef<HTMLElement>(null);
  const into = useRef<HTMLElement>(null);
  const trunkEdge = useRef<SVGRectElement>(null);
  const exitEdge = useRef<SVGRectElement>(null);
  const arrivals = useRef<Arrival[]>([]);
  /** How far the line has come through the pixels: a y, or minus an x when it goes sideways. */
  const reach = useRef(-Infinity);
  const [shape, setShape] = useState<Shape>(NOTHING);

  // The line follows the real places of the content, so it stays attached at any size.
  useEffect(() => {
    const section = svg.current!.parentElement!;
    let last = "";
    const update = () => {
      const result = measure(section, leaves, wear, out.current!.offsetTop, into.current!.offsetTop);
      arrivals.current = result.arrivals;
      // Often nothing has moved; then the drawing stays as it is.
      if (last === (last = JSON.stringify(result.shape))) return;
      setShape(wear ? wearShape(result.shape, wear) : result.shape);
    };
    const observer = new ResizeObserver(update);
    observer.observe(section);
    section
      .querySelectorAll("[data-branch], [data-loop], [data-fan], [data-seam]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [leaves, wear]);

  useEffect(() => {
    const svgEl = svg.current!;
    const section = svgEl.parentElement!;
    const { entry, x, width } = shape;
    const buds = [...svgEl.querySelectorAll<SVGGraphicsElement>("[data-end]")];
    const pieces = [...svgEl.querySelectorAll<SVGPathElement>("[data-trunk]")].map((path, i) => ({
      ...table(path),
      bud: buds[i],
    }));
    const paths = [...svgEl.querySelectorAll<SVGPathElement>("[data-at]")];
    const sideways = entry?.way === "side";
    // The line stays a little ahead of the middle of the screen while the page moves sideways.
    const lead = window.matchMedia(SPLIT).matches ? width * 0.14 : x - width * 0.3;
    let inside = 0;
    let before = 0;

    const stop = onTip((tip, crossed, now) => {
      const y = tip - (section.getBoundingClientRect().top + window.scrollY);
      /** Where the line is on its way out to the left, if it leaves aside or comes in sideways. */
      const aside = (distance: number) => x - distance * crossed - lead * Math.sin(Math.PI * crossed);
      let down = y;
      if (sideways) {
        // This section waits beside the screen, so its own line starts when the crossing is over.
        const left = aside(entry.from) + entry.from;
        reach.current = -left;
        inside = left <= x + 0.5 ? Math.min(y, inside + clamp(now - before, 0, 100) * 1.5) : 0;
        before = now;
        down = inside;
      } else {
        reach.current = y;
      }

      // Worn lines are complete from the start and uncovered up to the same places.
      trunkEdge.current?.setAttribute("height", `${Math.max(0, down)}`);
      if (exitEdge.current) exitEdge.current.x.baseVal.value = aside(width + seamRoom(section));

      for (const piece of pieces) {
        const { path, at, length, bud } = piece;
        const drawn = lengthAt(piece, piece.aside ? -aside(width + seamRoom(section)) : down);
        if (drawn === piece.drawn) continue;
        piece.drawn = drawn;
        path.style.visibility = drawn > 0 ? "visible" : "hidden";
        path.style.strokeDasharray = `${drawn.toFixed(1)} ${(length + 20).toFixed(1)}`;
        const growing = drawn > 0 && drawn < length;
        bud.style.visibility = growing ? "visible" : "hidden";
        if (!growing) continue;
        const end = at(drawn);
        bud.setAttribute("transform", `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)})`);
      }
      for (const path of paths) {
        if (!path.dataset.on && down >= Number(path.dataset.at)) path.dataset.on = "true";
      }
      for (const { el, at } of arrivals.current) {
        if (el.dataset.grown || down < at) continue;
        el.dataset.grown = "true";
        el.dispatchEvent(new Event("grown"));
      }
      return sideways && inside > 0 && inside < y;
    });
    wake();
    return stop;
  }, [shape]);

  const pieces = shape.exit ? [...shape.trunk, shape.exit] : shape.trunk;

  return (
    <>
      <svg
        ref={svg}
        className={styles.tree}
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        width={shape.width}
        height={shape.height}
        aria-hidden="true"
      >
        {shape.worn ? (
          <WornLines shape={shape} trunk={trunkEdge} exit={exitEdge} />
        ) : (
          shape.branches.map(({ d, twig, at }, i) => (
            <path key={`branch-${i}`} className={styles.branch} d={d} pathLength={1} data-twig={twig} data-at={at} />
          ))
        )}
        {pieces.map((d, i) => (
          <path
            key={`trunk-${i}`}
            className={shape.worn ? styles.guide : styles.trunk}
            d={d}
            data-trunk={d === shape.exit ? "aside" : "down"}
          />
        ))}
        {pieces.map((_, i) =>
          shape.worn ? (
            <rect key={`bud-${i}`} className={styles.bud} x={-7} y={-7} width={14} height={14} data-end />
          ) : (
            <circle key={`bud-${i}`} className={styles.bud} r={7} data-end />
          ),
        )}
      </svg>
      {shape.entry && <Crossing entry={shape.entry} reach={reach} />}
      <i ref={out} className={styles.out} />
      <i ref={into} className={styles.into} />
    </>
  );
}

/** The empty room that SidePass keeps beside the section for the pixels. */
function seamRoom(section: HTMLElement) {
  return (section.nextElementSibling as HTMLElement | null)?.offsetWidth ?? 0;
}

/**
 * For drawing a path up to a place: how long it is at evenly spaced points, and how far it has
 * come there. "Far" is down, or to the left for the piece that leaves aside.
 */
function table(path: SVGPathElement) {
  const { length, at } = trace(path.getAttribute("d")!);
  const aside = path.dataset.trunk === "aside";
  const steps = /[Cq]/.test(path.getAttribute("d")!) ? 90 : 1;
  const depths = Array.from({ length: steps + 1 }, (_, i) => {
    const point = at((length * i) / steps);
    return aside ? -point.x : point.y;
  });
  return { path, at, length, depths, aside, drawn: -1 };
}

function lengthAt({ length, depths }: { length: number; depths: number[] }, far: number) {
  const steps = depths.length - 1;
  const i = depths.findIndex((depth) => depth > far);
  if (i === 0) return 0;
  if (i < 0) return length;
  return (length * (i - 1 + clamp((far - depths[i - 1]) / (depths[i] - depths[i - 1])))) / steps;
}
