"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, lerp } from "@/lib/math";
import { onTip, wake } from "@/lib/tip";
import styles from "./Tree.module.css";

/**
 * The part of the line that runs through one section. Put it first in a section that is
 * `position: relative; isolation: isolate`, and mark the content:
 *
 *   data-lane           an empty element: the line runs down through it. The CSS of the section places it
 *                       in the free room of the layout, and the line swings from one lane to the next.
 *                       "in" and "out" are the two words of a title, which it runs through on phones too
 *   data-branch         gets a branch from the side; data-branch="twig" a thinner one
 *   data-drop="name"    gets a branch from above, together with all others of the same name
 *   data-loop           the line parts above it and closes again below it
 *   data-hold           inside a loop: gets a thin branch from one of the two sides, in turns
 *   data-bud            inside any of them: the part the branch points at
 *   data-bud="top"      the branch runs into the ruled line along its top
 *
 * On phones the line runs along the right edge, only leaves it for the titles, and everything gets a
 * branch.
 * When the line arrives, the element gets data-grown="true" and a "grown" event.
 */
const MARKS = "[data-branch], [data-drop], [data-loop], [data-hold]";

/** "title" is the place set by --through in tokens.css, which runs through the pinned last title. */
type Side = "middle" | "edge" | "title";
type Props = {
  /** Where it enters and leaves the section. The section above must leave where this one enters. */
  from?: Side;
  to?: Side;
  /** The line stops at the last branch of this section. */
  ends?: boolean;
};

/** Must match the media queries that use --rail in tokens.css. */
const SPLIT = "(min-width: 1000px)";
/** Distance of the line from the right edge of the page when it runs along it. */
const EDGE = 10;
/** Room between the end of a branch and what it points at. */
const GAP = 14;
/** Height in which the line parts or closes around a loop, and the room it leaves on both sides. */
const PART = 64;
const ROOM = 56;
/** Phones: height in which the line gets back to the edge below a title. */
const BACK = 84;
/** Height in which branches from above spread. */
const SPREAD = 100;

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

function measure(section: HTMLElement, { from, to, ends }: Required<Props>) {
  const width = section.offsetWidth;
  const height = section.offsetHeight;
  const trunk: string[] = [];
  const branches: Branch[] = [];
  const arrivals: { el: HTMLElement; at: number }[] = [];

  const marks = [...section.querySelectorAll<HTMLElement>(MARKS)].map((el) => {
    const bud = el.matches("[data-bud]") ? el : (el.querySelector<HTMLElement>("[data-bud]") ?? el);
    const box = place(bud, section);
    const ruled = bud.dataset.bud === "top";
    return { el, box, y: ruled ? box.top : (box.top + box.bottom) / 2, gap: ruled ? 0 : GAP };
  });
  type Mark = (typeof marks)[number];

  const add = ({ el }: Mark, at: number, d: string) => {
    const twig = el.dataset.branch === "twig" || el.dataset.hold !== undefined;
    branches.push({ d, twig, at });
    arrivals.push({ el, at });
  };
  const sameDrop = (mark: Mark) => marks.filter(({ el }) => el.dataset.drop === mark.el.dataset.drop);
  /** From the line at `x` down onto the middle of something. */
  const drop = (mark: Mark, x: number, split: number) => {
    const end = mark.box.top - GAP;
    const deep = end - split;
    const mid = (mark.box.left + mark.box.right) / 2;
    add(mark, split, `M${x} ${split}C${x} ${split + deep * 0.7} ${mid} ${split + deep * 0.2} ${mid} ${end}`);
  };
  const lowest = () => (ends ? Math.max(...branches.map(({ at }) => at)) : height);

  const lanes = [...section.querySelectorAll<HTMLElement>("[data-lane], [data-loop]")]
    .map((el) => ({ el, box: place(el, section), loop: el.dataset.loop !== undefined }))
    .sort((a, b) => a.box.top - b.box.top);

  let x = 0;
  let y = 0;
  let d = "";
  const begin = (startX: number) => {
    x = startX;
    d = `M${x} 0`;
  };
  const swing = (nextX: number, nextY: number) => {
    const aside = Math.abs(nextX - x);
    if (aside < 1) {
      d += `V${nextY}`;
    } else {
      const bend = Math.min(nextY - y, Math.max(120, aside * 0.5));
      const start = nextY - bend;
      d += `V${start}C${x} ${start + bend * 0.65} ${nextX} ${start + bend * 0.35} ${nextX} ${nextY}`;
    }
    x = nextX;
    y = nextY;
  };

  if (!window.matchMedia(SPLIT).matches) {
    const edge = width - EDGE;
    const r = 14;
    for (const mark of marks) {
      const { el, box, gap } = mark;
      const hidden =
        el.dataset.drop !== undefined &&
        sameDrop(mark).some((other) => other.box.right > box.right + 4 && other.box.top < box.bottom && other.box.bottom > box.top);
      if (hidden) {
        // Something else stands between it and the line, so the branch goes over that.
        drop(mark, edge, Math.min(...sameDrop(mark).filter((other) => other.box.top < box.bottom && other.box.bottom > box.top).map((other) => other.box.top)) - GAP - 50);
        continue;
      }
      // Something tall is reached near its top, not in the middle.
      const y = Math.min(mark.y, box.top + 60);
      add(mark, y - r, `M${edge} ${y - r}q0 ${r} ${-r} ${r}H${box.right + (gap && 6)}`);
    }
    begin(edge);
    for (const { el, box } of lanes) {
      if (el.dataset.lane !== "in" && el.dataset.lane !== "out") continue;
      swing((box.left + box.right) / 2, box.top);
      d += `V${box.bottom}`;
      y = box.bottom;
      if (el.dataset.lane === "out") swing(edge, y + BACK);
    }
    trunk.push(`${d}V${lowest()}`);
    return { shape: { width, height, trunk, branches }, arrivals };
  }

  const through = parseFloat(getComputedStyle(section).getPropertyValue("--through")) / 100;
  const sideX = (side: Side) => (side === "edge" ? width - EDGE : width * (side === "title" ? through : 0.5));

  /** The upright parts, where branches can start. */
  const upright: { x: number; from: number; to: number }[] = [];
  const arms = new Map<HTMLElement, [number, number]>();
  begin(sideX(from));
  for (const { el, box, loop } of lanes) {
    const mid = (box.left + box.right) / 2;
    if (!loop) {
      swing(mid, box.top);
      d += `V${box.bottom}`;
      upright.push({ x: mid, from: box.top, to: box.bottom });
      y = box.bottom;
      continue;
    }
    const top = box.top - PART - 8;
    const bottom = box.bottom + PART + 8;
    swing(mid, top);
    trunk.push(d);
    arms.set(el, [box.right + ROOM, box.left - ROOM]);
    for (const arm of arms.get(el)!) {
      trunk.push(
        `M${mid} ${top}C${mid} ${top + PART * 0.8} ${arm} ${top + PART * 0.1} ${arm} ${top + PART}` +
          `V${bottom - PART}C${arm} ${bottom - PART * 0.1} ${mid} ${bottom - PART * 0.8} ${mid} ${bottom}`,
      );
    }
    arrivals.push({ el, at: top });
    d = `M${mid} ${bottom}`;
    y = bottom;
  }
  if (!upright.length) upright.push({ x: sideX(from), from: 0, to: height });

  const laneAt = (at: number) => {
    const far = (lane: (typeof upright)[number]) => Math.max(lane.from - at, at - lane.to, 0);
    return upright.reduce((best, lane) => (far(lane) < far(best) ? lane : best));
  };

  let held = 0;
  for (const mark of marks) {
    const { el, box, gap } = mark;
    if (el.dataset.loop !== undefined) continue;
    if (el.dataset.drop !== undefined) {
      const split = Math.min(...sameDrop(mark).map((other) => other.box.top)) - GAP - SPREAD;
      drop(mark, laneAt(split).x, split);
      continue;
    }
    if (el.dataset.hold !== undefined) {
      const right = held++ % 2 === 0;
      const arm = arms.get(el.closest<HTMLElement>("[data-loop]")!)![right ? 0 : 1];
      const end = right ? box.right + GAP : box.left - GAP;
      add(mark, mark.y - 40, `M${arm} ${mark.y - 40}C${arm} ${mark.y - 6} ${lerp(arm, end, 0.35)} ${mark.y} ${end} ${mark.y}`);
      continue;
    }
    const lane = laneAt(mark.y);
    const right = (box.left + box.right) / 2 > lane.x;
    const end = right ? box.left - gap : box.right + gap;
    const rise = Math.min(Math.abs(end - lane.x) * 0.8, 90);
    const at = Math.min(Math.max(mark.y - rise, lane.from), mark.y);
    add(mark, at, `M${lane.x} ${at}C${lane.x} ${at + (mark.y - at) * 0.85} ${lerp(lane.x, end, 0.35)} ${mark.y} ${end} ${mark.y}`);
  }

  if (ends) d += `V${lowest()}`;
  else swing(sideX(to), height);
  trunk.push(d);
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

export function Tree({ from = "middle", to = "middle", ends = false }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const arrivals = useRef<{ el: HTMLElement; at: number }[]>([]);
  const [shape, setShape] = useState<Shape>({ width: 0, height: 0, trunk: [], branches: [] });

  // The line follows the real places of the content, so it stays attached at any size.
  useEffect(() => {
    const section = svg.current!.parentElement!;
    const update = () => {
      const result = measure(section, { from, to, ends });
      arrivals.current = result.arrivals;
      setShape(result.shape);
    };
    const observer = new ResizeObserver(update);
    observer.observe(section);
    section
      .querySelectorAll(MARKS)
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [from, to, ends]);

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
