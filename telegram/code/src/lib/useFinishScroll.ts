"use client";

import { useEffect, type RefObject } from "react";
import { easeInOut, lerp, prefersReducedMotion } from "./math";

/** How long the page has to stand still before it moves on by itself, in milliseconds. */
const IDLE = 160;
/** Time for a whole scene. What is left of one takes its share of this. */
const DURATION = 2800;

/**
 * Finishes a pinned scene when the visitor stops scrolling in the middle of it: forwards if
 * they were scrolling down, back to the start if they were scrolling up. Any wheel, key or
 * touch takes over again.
 *
 * `ref` is the tall wrapper, as in useScrollScene. `from` and `to` are the progress values
 * between which the scene counts as unfinished.
 */
export function useFinishScroll(ref: RefObject<HTMLElement | null>, from: number, to: number) {
  useEffect(() => {
    const wrapper = ref.current!;
    const stage = wrapper.firstElementChild as HTMLElement;
    let lastY = window.scrollY;
    let down = true;
    let touching = false;
    let gliding = false;
    /** Where the glide put the page last. */
    let placed = 0;
    let timer = 0;
    let raf = 0;

    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      gliding = false;
    };

    const finish = () => {
      if (touching) return;
      const travel = wrapper.offsetHeight - stage.offsetHeight;
      const top = wrapper.getBoundingClientRect().top;
      const progress = -top / travel;
      if (progress <= from || progress >= to) return;

      const start = window.scrollY;
      const end = start + top + (down ? travel : 0);
      const duration = Math.max(600, DURATION * (Math.abs(end - start) / travel));
      const startedAt = performance.now();
      gliding = true;
      placed = start;
      const tick = (now: number) => {
        const t = prefersReducedMotion() ? 1 : Math.min(1, Math.max(0, (now - startedAt) / duration));
        window.scrollTo({ top: lerp(start, end, easeInOut(t)), behavior: "instant" });
        placed = window.scrollY;
        if (t < 1) raf = requestAnimationFrame(tick);
        else gliding = false;
      };
      raf = requestAnimationFrame(tick);
    };

    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(finish, IDLE);
    };
    const onScroll = () => {
      const y = window.scrollY;
      // Something else moved the page, such as a menu link: let it.
      if (gliding && Math.abs(y - placed) > 2) stop();
      if (!gliding && y !== lastY) {
        down = y > lastY;
        wait();
      }
      lastY = y;
    };
    // The visitor takes over. Waiting starts again here too, in case nothing scrolls after it.
    const onInput = () => {
      stop();
      wait();
    };
    const onTouchStart = () => {
      touching = true;
      stop();
    };
    const onTouchEnd = (e: TouchEvent) => {
      touching = e.touches.length > 0;
      if (!touching) wait();
    };

    const passive = { passive: true } as const;
    window.addEventListener("scroll", onScroll, passive);
    window.addEventListener("wheel", onInput, passive);
    window.addEventListener("keydown", onInput);
    window.addEventListener("touchstart", onTouchStart, passive);
    window.addEventListener("touchend", onTouchEnd, passive);
    window.addEventListener("touchcancel", onTouchEnd, passive);
    return () => {
      stop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("keydown", onInput);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [ref, from, to]);
}
