"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Runs `onFrame` every animation frame while the element is on screen or close to it, with its current
 * position. For sections that react to scrolling without being pinned
 * (pinned ones use useScrollScene).
 */
export function useViewFrame(
  ref: RefObject<HTMLElement | null>,
  onFrame: (rect: DOMRect, now: number) => void,
) {
  const callback = useRef(onFrame);
  useEffect(() => {
    callback.current = onFrame;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const tick = (now: number) => {
      callback.current(el.getBoundingClientRect(), now);
      raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "8% 0px" },
    );
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ref]);
}
