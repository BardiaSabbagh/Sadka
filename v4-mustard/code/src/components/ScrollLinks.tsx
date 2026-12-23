"use client";

import { useEffect } from "react";
import { clamp, prefersReducedMotion } from "@/lib/math";

/**
 * Every link to a part of this page glides there instead of jumping. Longer ways take a little
 * longer. The visitor can take over at any moment with the wheel, a key or a finger.
 */
export function ScrollLinks() {
  useEffect(() => {
    let raf = 0;
    const root = document.documentElement;
    const stop = () => {
      cancelAnimationFrame(raf);
      delete root.dataset.gliding;
    };

    const glide = (target: HTMLElement) => {
      stop();
      root.dataset.gliding = target.id; // lib/useTakeover.ts lets it pass
      const start = window.scrollY;
      const end = () =>
        Math.min(
          target.getBoundingClientRect().top + window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        );
      const screens = Math.abs(end() - start) / window.innerHeight;
      const duration = prefersReducedMotion() ? 0 : clamp(900 + screens * 130, 900, 2400);
      const startedAt = performance.now();

      const land = () => {
        // One frame later, when the last scroll event has been handled.
        raf = requestAnimationFrame(stop);
        // Keyboard and screen reader users continue from here, not from the menu.
        if (target.tabIndex < 0) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };

      const tick = (now: number) => {
        // lib/useTakeover.ts does the rest of the way.
        if (root.dataset.hold) {
          land();
          return;
        }
        const t = duration ? clamp((now - startedAt) / duration) : 1;
        const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        // The target is measured again each time, in case the page changes height on the way.
        window.scrollTo({ top: start + (end() - start) * eased, behavior: "instant" });
        if (t < 1) {
          raf = requestAnimationFrame(tick);
          return;
        }
        land();
      };
      raf = requestAnimationFrame(tick);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      if (root.dataset.hold) return;
      history.pushState(null, "", link.hash);
      glide(target);
    };

    const passive = { passive: true } as const;
    document.addEventListener("click", onClick);
    window.addEventListener("wheel", stop, passive);
    window.addEventListener("touchstart", stop, passive);
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  return null;
}
