"use client";

import { useEffect, useRef, useState } from "react";
import { Rise } from "@/components/Rise/Rise";
import { RAIL, SPLIT } from "@/components/Tree/measure";
import { advantage } from "@/content/advantage";
import { useTakeover } from "@/lib/useTakeover";
import styles from "./Advantages.module.css";

/** Must match the media query in Advantages.module.css. */
const WIDE = "(min-width: 1000px) and (min-height: 640px)";

type Lines = { width: number; height: number; wide: boolean; paths: string[]; onward: string[] };

/**
 * The title sits in the centre and one line leaves it, splitting into six branches.
 * Each advantage is uncovered from the side its branch touches, once the branch has arrived.
 * Wide screens: three on each side, drawn together. Phones: one line runs down the side and
 * every branch waits until its advantage is on screen.
 * Then the line closes around the text and runs on into the next section (components/Tree).
 * The page brings the visitor here by itself and waits until everything has appeared.
 */
export function Advantages() {
  const wrapper = useRef<HTMLElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState<Lines>({ width: 0, height: 0, wide: true, paths: [], onward: [] });
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState<number[]>([]);
  useTakeover(wrapper);

  // Start once the logo circle has filled the screen; reset when the visitor goes back above it.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setOn(entry.isIntersecting || entry.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -92% 0px" },
    );
    observer.observe(wrapper.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const items = [...map.current!.querySelectorAll<HTMLElement>("[data-item]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const arrived = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => items.indexOf(entry.target as HTMLElement));
        if (arrived.length) setSeen((prev) => [...new Set([...prev, ...arrived])]);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // The lines follow the real text positions, so they stay attached at any size.
  useEffect(() => {
    const mapEl = map.current!;
    const measure = () => {
      const wide = window.matchMedia(WIDE).matches;
      const width = mapEl.offsetWidth;
      const items = [...mapEl.querySelectorAll<HTMLElement>("[data-item]")].map((el) => ({
        left: el.offsetLeft,
        right: el.offsetLeft + el.offsetWidth,
        y: el.offsetTop + (el.firstElementChild as HTMLElement).offsetHeight / 2,
      }));
      const end = wrapper.current!.offsetHeight - mapEl.offsetTop;
      setLines({
        width,
        height: mapEl.offsetHeight,
        wide,
        paths: wide ? widePaths(hub.current!, items) : narrowPaths(hub.current!, items, width),
        onward: wide ? wideOnward(hub.current!, body.current!, end) : narrowOnward(items, width, end),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(mapEl);
    observer.observe(wrapper.current!);
    measure();
    return () => observer.disconnect();
  }, []);

  const shown = (i: number) => on && (lines.wide || seen.includes(i));

  return (
    <section ref={wrapper} className={`${styles.wrapper} navy`} data-tone="navy" id="advantage" aria-labelledby="advantage-title">
      <div className={styles.stage}>
        <div ref={map} className={styles.map}>
          <svg
            className={styles.lines}
            viewBox={`0 0 ${lines.width} ${lines.height}`}
            width={lines.width}
            height={lines.height}
            aria-hidden="true"
          >
            {lines.paths.map((d, i) => (
              <path key={i} d={d} pathLength={1} data-on={shown(i)} />
            ))}
            {lines.onward.map((d, i) => (
              <path key={`onward-${i}`} d={d} pathLength={1} data-on={shown(lines.paths.length - 1)} data-onward={i} />
            ))}
          </svg>
          <div className={styles.centre}>
            <h2 id="advantage-title" className={styles.title}>
              <Rise active={on} order={0}>
                {advantage.title}
              </Rise>
            </h2>
            <p className={styles.lead}>
              <Rise active={on} order={1}>
                {advantage.lead}
              </Rise>
            </p>
            <p ref={body} className={styles.body}>
              <Rise active={on} order={2}>
                {advantage.body}
              </Rise>
            </p>
            <div ref={hub} className={styles.hub} />
          </div>
          <h3 className="sr-only">{advantage.listTitle}</h3>
          <dl className={styles.list}>
            {advantage.items.map((item, i) => (
              <div key={item.title} className={styles.item} data-item data-on={shown(i)}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

type Box = { left: number; right: number; y: number };
const GAP = 14;

/** The marker's place on the map; its own offsets are relative to the centre column. */
function place(hub: HTMLElement) {
  const column = hub.offsetParent as HTMLElement;
  const left = column.offsetLeft + hub.offsetLeft;
  return { left, right: left + hub.offsetWidth, x: left + hub.offsetWidth / 2, y: column.offsetTop + hub.offsetTop };
}

/** From the centre, out along one shared line, then a curve to each advantage. */
function widePaths(hub: HTMLElement, items: Box[]) {
  const { left, right, x, y } = place(hub);
  return items.map((item) => {
    const toRight = item.left > x;
    const end = toRight ? item.left - GAP : item.right + GAP;
    const split = toRight ? right : left;
    const mid = (split + end) / 2;
    return `M${x} ${y}H${split}C${mid} ${y} ${mid} ${item.y} ${end} ${item.y}`;
  });
}

/** Off the shared line on both sides, around the paragraph and down to the next section. */
function wideOnward(hub: HTMLElement, body: HTMLElement, end: number) {
  const { left, right, x, y } = place(hub);
  const column = hub.offsetParent as HTMLElement;
  const under = column.offsetTop + body.offsetTop + body.offsetHeight + 4;
  const close = Math.min(under + 64, end - 8);
  const arm = (edge: number, inwards: number) =>
    `M${edge + 44 * inwards} ${y}C${edge + 16 * inwards} ${y} ${edge} ${y + 10} ${edge} ${y + 44}` +
    `V${under}C${edge} ${under + 50} ${x} ${under + 8} ${x} ${close}`;
  return [arm(left + 4, 1), arm(right - 4, -1), `M${x} ${close}V${end}`];
}

/** On from the last branch; to the middle when the next section has its line there. */
function narrowOnward(items: Box[], width: number, end: number) {
  const rail = width - RAIL;
  const from = `M${rail} ${items[items.length - 1].y - 14}`;
  if (!window.matchMedia(SPLIT).matches) return [`${from}V${end}`];
  const middle = width / 2;
  return [`${from}V${end - 76}C${rail} ${end - 10} ${middle} ${end - 66} ${middle} ${end}`];
}

/** Down the right edge; each piece continues where the previous branch left the line. */
function narrowPaths(hub: HTMLElement, items: Box[], width: number) {
  const { x, y } = place(hub);
  const rail = width - RAIL;
  const r = 14;
  return items.map((item, i) => {
    const from =
      i === 0
        ? `M${x} ${y}v10q0 ${r} ${r} ${r}H${rail - r}q${r} 0 ${r} ${r}`
        : `M${rail} ${items[i - 1].y - r}`;
    return `${from}V${item.y - r}q0 ${r} ${-r} ${r}H${item.right + 6}`;
  });
}
