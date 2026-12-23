"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, easeInOut, prefersReducedMotion, range } from "@/lib/math";
import { useViewFrame } from "@/lib/useViewFrame";
import styles from "./SidePass.module.css";

type Props = {
  /** The section that leaves to the right. Needs a min-height of var(--stage). */
  from: ReactNode;
  fromId: string;
  fromColor: string;
  /**
   * The section that enters from the left. Needs a min-height of var(--stage), and a sideways
   * PixelSeam inside it.
   */
  to: ReactNode;
  toId: string;
};

/**
 * Sideways transition. The first section scrolls normally until its end reaches the bottom of
 * the screen; then the page moves right and the second one comes in from the left, with room
 * for an upright PixelSeam between them. After that the second scrolls normally.
 *
 * Both sections stay in place with `position: sticky`; only the sideways move is scripted.
 * It starts underneath the GlitchCover before it and holds the first section still, in place,
 * until that has dissolved.
 * Their ids sit on plain markers, because links cannot scroll to a section that is stuck.
 */
export function SidePass({ from, fromId, fromColor, to, toId }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const fromMarker = useRef<HTMLSpanElement>(null);
  const toMarker = useRef<HTMLSpanElement>(null);
  const leaving = useRef<HTMLDivElement>(null);
  const entering = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const progress = useRef(-1);

  useEffect(() => {
    const sections = [leaving.current!, entering.current!];
    const resize = new ResizeObserver(() => {
      for (const el of sections) {
        el.parentElement!.style.setProperty("--height", `${el.offsetHeight}px`);
      }
    });
    sections.forEach((el) => resize.observe(el));
    return () => resize.disconnect();
  }, []);

  useViewFrame(wrapper, (rect) => {
    const space = spacer.current!.getBoundingClientRect();
    const stage = space.height * 2; // the spacer is half a stage high
    const target = clamp((stage - space.top) / (space.height + stage));
    const last = progress.current;
    let p = last < 0 || prefersReducedMotion() ? target : last + (target - last) * 0.2;
    if (Math.abs(target - p) < 0.0005) p = target;
    progress.current = p;

    const distance = rect.width + room.current!.clientWidth;
    const x = Math.round(easeInOut(range(p, 0.12, 0.96)) * distance);
    leaving.current!.style.transform = x ? `translateX(${x}px)` : "none";
    entering.current!.style.transform = x < distance ? `translateX(${x - distance}px)` : "none";
  });

  return (
    <div ref={wrapper} className={styles.wrapper}>
      <div className={styles.lead} />
      <span ref={fromMarker} id={fromId} className={styles.marker} />
      <div
        className={styles.from}
        onFocus={() => {
          const marker = fromMarker.current!;
          if (marker.getBoundingClientRect().top > 1) marker.scrollIntoView();
        }}
      >
        <div ref={leaving} className={styles.move}>
          {from}
          <div ref={room} className={styles.room} style={{ background: fromColor, outlineColor: fromColor }} />
        </div>
      </div>
      <div ref={spacer} className={styles.spacer} />
      <span ref={toMarker} id={toId} className={styles.marker} />
      <div
        className={styles.to}
        // Keyboard users who tab into it before it has arrived are taken there.
        onFocus={() => progress.current < 1 && toMarker.current!.scrollIntoView()}
      >
        <div ref={entering} className={`${styles.move} ${styles.waiting}`}>
          {to}
        </div>
      </div>
    </div>
  );
}
