import { clamp, lerp, prefersReducedMotion } from "./math";

/**
 * The growing end of the line, shared by every section: its distance from the top of the page in
 * pixels. It runs a little ahead of the reader, in the lower part of the screen, and never shrinks.
 */
let tip = 0;
let raf = 0;
let last = 0;
const listeners = new Set<(tip: number) => void>();

/** Share of the screen height at which the end of the line is kept. */
const LEAD = 0.72;

function goal() {
  const screen = window.innerHeight;
  const left = document.documentElement.scrollHeight - screen - window.scrollY;
  // Near the end of the page it reaches all the way down.
  return window.scrollY + screen * lerp(1, LEAD, clamp(left / (screen * 0.5)));
}

function grow(now: number) {
  const dt = Math.min(200, now - last);
  last = now;
  // After a long jump it starts at the top of the screen, so nobody waits for it on an empty page.
  tip = Math.max(tip, window.scrollY);
  const missing = goal() - tip;
  if (missing > 0.5 && !prefersReducedMotion()) {
    tip += missing * (1 - Math.exp(-dt / 160));
    raf = requestAnimationFrame(grow);
  } else {
    tip += Math.max(0, missing);
    raf = 0;
  }
  listeners.forEach((listener) => listener(tip));
}

/** Runs only while there is something left to grow. */
export function wake() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(grow);
}

export function onTip(listener: (tip: number) => void) {
  if (!listeners.size) {
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
  }
  listeners.add(listener);
  wake();
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}
