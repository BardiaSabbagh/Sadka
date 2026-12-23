"use client";

import { useEffect, useRef, type RefObject } from "react";
import { clamp, prefersReducedMotion } from "./math";

export type SceneFrame = { progress: number; now: number; dt: number };

/**
 * Drives a pinned scroll scene.
 *
 * Markup contract: `ref` is a tall wrapper whose FIRST child is the `position: sticky` stage.
 * `onFrame` runs every animation frame while the wrapper is near the viewport, with
 * progress 0 when the stage pins and 1 when it lets go. Write styles directly to DOM
 * refs inside it; do not set React state on every frame.
 */
export function useScrollScene(
  ref: RefObject<HTMLElement | null>,
  onFrame: (frame: SceneFrame) => void,
) {
  const callback = useRef(onFrame);
  useEffect(() => {
    callback.current = onFrame;
  });

  useEffect(() => {
    const wrapper = ref.current;
    if (!wrapper) return;
    const stage = wrapper.firstElementChild as HTMLElement;
    const reduced = prefersReducedMotion();

    const read = () => {
      const travel = wrapper.offsetHeight - stage.offsetHeight;
      return travel > 0 ? clamp(-wrapper.getBoundingClientRect().top / travel) : 0;
    };

    let progress = read();
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const target = read();
      // Light smoothing hides the steps of a mouse wheel.
      progress = reduced ? target : progress + (target - progress) * (1 - Math.exp(-dt / 70));
      if (Math.abs(target - progress) < 0.0002) progress = target;
      callback.current({ progress, now, dt });
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        progress = read();
        last = performance.now();
        if (entry.isIntersecting) raf = requestAnimationFrame(tick);
        else callback.current({ progress, now: last, dt: 16 });
      },
      { rootMargin: "15% 0px" },
    );
    observer.observe(wrapper);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ref]);
}
