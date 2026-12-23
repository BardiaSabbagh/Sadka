"use client";

import { useEffect, useRef, useState } from "react";
import { clamp } from "@/lib/math";
import { onTip, wake } from "@/lib/tip";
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
 */

/** Must match the media queries that use --rail in tokens.css. */
export const SPLIT = "(min-width: 1000px)";
/** Distance of the line from the right edge of the content on phones. */
export const RAIL = 3;

/** Room between the end of a branch and what it points at. */
const GAP = 14;
/** Height in which the line parts or closes around a loop. */
const PART = 64;
/** Height in which the line spreads into the fan. */
const SPREAD = 130;

type Branch = { d: string; twig: boolean; at: number };
type Shape = { width: number; height: number; trunk: string[]; branches: Branch[] };
type Box = { left: number; right: number; top: number; bottom: number };

/** The place inside the section, ignoring transforms that are still running. */
function place(el: HTMLElement, section: HTMLElement): Box {
  let left = 0;
  let top = 0;
  let at: HTMLElement | null = el;
  while (at && at !== section) {
    left += at.offsetLeft;
    top += at.offsetTop;
    at = at.offsetParent as HTMLElement | null;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

function measure(section: HTMLElement) {
  const width = section.offsetWidth;
  const height = section.offsetHeight;
  const trunk: string[] = [];
  const branches: Branch[] = [];
  const arrivals: { el: HTMLElement; at: number }[] = [];

  const all = (name: string) =>
    [...section.querySelectorAll<HTMLElement>(`[data-${name}]`)].map((el) => {
      const bud = place(el.querySelector<HTMLElement>("[data-bud]") ?? el, section);
      return { el, box: place(el, section), middle: (bud.top + bud.bottom) / 2 };
    });
  const loops = all("loop");
  const fan = all("fan");
  const leaves = all("branch");

  if (!window.matchMedia(SPLIT).matches) {
    const x = width - parseFloat(getComputedStyle(section).paddingRight) - RAIL;
    const r = 14;
    for (const { el, box, middle } of [...loops, ...leaves, ...fan]) {
      // Something tall is reached near its top, not in the middle.
      const y = Math.min(middle, box.top + 60);
      const at = y - r;
      branches.push({ d: `M${x} ${at}q0 ${r} ${-r} ${r}H${box.right + 6}`, twig: el.dataset.branch === "twig", at });
      arrivals.push({ el, at });
      el.dataset.side = "left";
    }
    const end = fan.length ? Math.max(...branches.map((b) => b.at)) : height;
    trunk.push(`M${x} 0V${end}`);
    return { shape: { width, height, trunk, branches }, arrivals };
  }

  const x = width / 2;
  const closed: number[] = [0];
  let y = 0;
  for (const { el, box } of loops) {
    const held = el.dataset.loop === "held";
    const room = held ? 64 : 32;
    const top = box.top - PART - 8;
    const bottom = box.bottom + PART + 8;
    trunk.push(`M${x} ${y}V${top}`);
    for (const edge of [box.right, box.left]) {
      const out = Math.sign(edge - x);
      const arm = edge + room * out;
      trunk.push(
        `M${x} ${top}C${x} ${top + PART * 0.8} ${arm} ${top + PART * 0.1} ${arm} ${top + PART}` +
          `V${bottom - PART}C${arm} ${bottom - PART * 0.1} ${x} ${bottom - PART * 0.8} ${x} ${bottom}`,
      );
      if (!held) continue;
      for (const share of [0.2, 0.5, 0.8]) {
        const to = box.top + (box.bottom - box.top) * share;
        branches.push({ d: `M${arm} ${to - 44}C${arm} ${to - 8} ${arm - 20 * out} ${to} ${edge} ${to}`, twig: false, at: to - 44 });
      }
    }
    arrivals.push({ el, at: top });
    closed.push(bottom);
    y = bottom;
  }

  if (fan.length) {
    const end = Math.min(...fan.map(({ box }) => box.top)) - GAP;
    const split = end - SPREAD;
    trunk.push(`M${x} ${y}V${split}`);
    for (const { el, box } of fan) {
      const to = (box.left + box.right) / 2;
      branches.push({ d: `M${x} ${split}C${x} ${split + SPREAD * 0.7} ${to} ${split + SPREAD * 0.2} ${to} ${end}`, twig: false, at: split });
      arrivals.push({ el, at: split });
    }
  } else {
    trunk.push(`M${x} ${y}V${height}`);
  }

  for (const { el, box, middle } of leaves) {
    const right = (box.left + box.right) / 2 > x;
    const to = right ? box.left - GAP : box.right + GAP;
    const rise = Math.min(Math.abs(to - x) * 0.8, 90);
    // Never from inside a loop.
    const at = Math.max(middle - rise, ...closed.filter((end) => end < middle));
    branches.push({
      d: `M${x} ${at}C${x} ${at + (middle - at) * 0.85} ${x + (to - x) * 0.35} ${middle} ${to} ${middle}`,
      twig: el.dataset.branch === "twig",
      at,
    });
    arrivals.push({ el, at });
    el.dataset.side = right ? "right" : "left";
  }
  return { shape: { width, height, trunk, branches }, arrivals };
}

/** For drawing a path down to a height: how long it is at evenly spaced points, and how deep. */
function table(path: SVGPathElement) {
  const length = path.getTotalLength();
  const steps = path.getAttribute("d")!.includes("C") ? 90 : 1;
  const depths = Array.from({ length: steps + 1 }, (_, i) => path.getPointAtLength((length * i) / steps).y);
  return { path, length, depths, drawn: -1 };
}

function lengthAt({ length, depths }: { length: number; depths: number[] }, y: number) {
  const steps = depths.length - 1;
  const i = depths.findIndex((depth) => depth > y);
  if (i === 0) return 0;
  if (i < 0) return length;
  return (length * (i - 1 + clamp((y - depths[i - 1]) / (depths[i] - depths[i - 1])))) / steps;
}

export function Tree() {
  const svg = useRef<SVGSVGElement>(null);
  const arrivals = useRef<{ el: HTMLElement; at: number }[]>([]);
  const [shape, setShape] = useState<Shape>({ width: 0, height: 0, trunk: [], branches: [] });

  // The line follows the real places of the content, so it stays attached at any size.
  useEffect(() => {
    const section = svg.current!.parentElement!;
    const update = () => {
      const result = measure(section);
      arrivals.current = result.arrivals;
      setShape(result.shape);
    };
    const observer = new ResizeObserver(update);
    observer.observe(section);
    section
      .querySelectorAll("[data-branch], [data-loop], [data-fan]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svg.current!;
    const section = svgEl.parentElement!;
    const trunk = [...svgEl.querySelectorAll<SVGPathElement>("[data-trunk]")].map(table);
    const buds = [...svgEl.querySelectorAll<SVGCircleElement>("circle")];
    const paths = [...svgEl.querySelectorAll<SVGPathElement>("[data-at]")];

    const stop = onTip((tip) => {
      const y = tip - (section.getBoundingClientRect().top + window.scrollY);
      trunk.forEach((piece, i) => {
        const drawn = lengthAt(piece, y);
        if (drawn === piece.drawn) return;
        piece.drawn = drawn;
        const { path, length } = piece;
        path.style.visibility = drawn > 0 ? "visible" : "hidden";
        path.style.strokeDasharray = `${drawn.toFixed(1)} ${(length + 20).toFixed(1)}`;
        const growing = drawn > 0 && drawn < length;
        buds[i].style.visibility = growing ? "visible" : "hidden";
        if (!growing) return;
        const end = path.getPointAtLength(drawn);
        buds[i].setAttribute("transform", `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)})`);
      });
      for (const path of paths) {
        if (!path.dataset.on && y >= Number(path.dataset.at)) path.dataset.on = "true";
      }
      for (const { el, at } of arrivals.current) {
        if (el.dataset.grown || y < at) continue;
        el.dataset.grown = "true";
        el.dispatchEvent(new Event("grown"));
      }
    });
    wake();
    return stop;
  }, [shape]);

  return (
    <svg
      ref={svg}
      className={styles.tree}
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      width={shape.width}
      height={shape.height}
      aria-hidden="true"
    >
      {shape.branches.map(({ d, twig, at }, i) => (
        <path key={`branch-${i}`} className={styles.branch} d={d} pathLength={1} data-twig={twig} data-at={at} />
      ))}
      {shape.trunk.map((d, i) => (
        <path key={`trunk-${i}`} className={styles.trunk} d={d} data-trunk />
      ))}
      {shape.trunk.map((_, i) => (
        <circle key={`bud-${i}`} className={styles.bud} r={7} />
      ))}
    </svg>
  );
}
