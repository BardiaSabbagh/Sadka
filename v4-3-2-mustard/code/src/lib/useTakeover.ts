"use client";

import { useEffect, type RefObject } from "react";
import { clamp, prefersReducedMotion } from "@/lib/math";

/** Milliseconds for the second half of the dive. */
const DIVE = 1300;
/** The page is given back after this long whatever happens. */
const LONGEST = 7000;

/**
 * The second half of the hero dive runs by itself. When the visitor scrolls down past the middle of
 * the way to this element, the page travels the rest alone and then stands still until everything
 * that appears in the element has finished moving. Scrolling does nothing in the meantime.
 * Scrolling up is always free, and so are menu links to other places and jumps by the browser.
 */
export function useTakeover(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    const root = document.documentElement;
    const place = () => el.getBoundingClientRect().top + window.scrollY;
    let last = window.scrollY;
    let pushed = -Infinity;
    let raf = 0;
    let timer = 0;

    const release = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      last = window.scrollY;
      delete root.dataset.hold;
    };

    /**
     * Waits for the first branch to start, then for every running transition to end. On a phone held
     * sideways the branches are further down, so there only the texts on the screen are waited for.
     */
    const whenFormed = () => {
      if (!root.dataset.hold) return;
      const first = el.querySelector<HTMLElement>("[data-item]")!;
      // The line that Advantages.tsx uses to show a branch.
      const onScreen = first.getBoundingClientRect().top < window.innerHeight * 0.85;
      if (onScreen && first.dataset.on !== "true") {
        raf = requestAnimationFrame(whenFormed);
        return;
      }
      raf = requestAnimationFrame(() => {
        const moving = el.getAnimations({ subtree: true });
        if (moving.length) Promise.allSettled(moving.map((a) => a.finished)).then(whenFormed);
        else release();
      });
    };

    const takeOver = () => {
      root.dataset.hold = "true"; // stops the scrolling, see globals.css
      const end = place();
      // A hard push may already be past the dive; it is still shown from the middle on.
      const start = window.scrollY > end * 0.8 ? end / 2 : window.scrollY;
      const duration = prefersReducedMotion() ? 0 : DIVE * ((end - start) / (end / 2));
      const startedAt = performance.now();
      const tick = (now: number) => {
        const t = duration ? clamp((now - startedAt) / duration) : 1;
        // Keeps the visitor's speed at first and lands softly.
        window.scrollTo({ top: start + (place() - start) * (1 - (1 - t) ** 1.7), behavior: "instant" });
        raf = requestAnimationFrame(t < 1 ? tick : whenFormed);
      };
      tick(startedAt);
      timer = window.setTimeout(release, LONGEST);
    };

    const onScroll = () => {
      const y = window.scrollY;
      const before = last;
      last = y;
      if (root.dataset.hold) return;
      const middle = place() / 2;
      if (before >= middle || y < middle) return;
      const jumped = y - before > window.innerHeight && performance.now() - pushed > 1000;
      const { gliding } = root.dataset;
      if (gliding ? gliding === el.id : !jumped) takeOver();
    };

    /** The visitor's own wheel or finger, however hard, is never mistaken for a browser jump. */
    const onPush = (e: Event) => {
      pushed = performance.now();
      if (root.dataset.hold && e.cancelable) e.preventDefault();
    };

    window.addEventListener("wheel", onPush, { passive: false });
    window.addEventListener("touchmove", onPush, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onPush);
      window.removeEventListener("touchmove", onPush);
      window.removeEventListener("scroll", onScroll);
      release();
    };
  }, [ref]);
}
