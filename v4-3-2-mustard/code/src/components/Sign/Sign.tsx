"use client";

import { useEffect, useRef, useState } from "react";
import { SPLIT } from "@/components/Tree/measure";
import type { ChannelId } from "@/content/channels";
import { prefersReducedMotion, range } from "@/lib/math";
import { fitCanvas } from "@/lib/pixels/canvas";
import { drawCover, glitchBeat, loadGlitchFont, snapCell } from "@/lib/pixels/glitch";
import { pixelLetter } from "@/lib/pixels/worn";
import { letters, logos } from "@/lib/signs";
import styles from "./Sign.module.css";

/** Times in milliseconds. The letter is drawn and read first; then it tears, then the pixels come. */
const DRAWN = 2300;
const READ = 700;
const NEXT = 380;
const TEAR = 420;
const CHANGE = 1000;

/** Navy and cream tiles with mustard letters, the same as between the sections. */
const COLORS = { from: "#001520", to: "#ece1c2", fromInk: "#d19a2a", toInk: "#001520" };

type Props = {
  letter: string;
  logo: ChannelId;
  /** Letters in one row change one after another in this order. */
  order: number;
};

/**
 * A letter that glitches into a logo: it tears into strips, pixels swallow it, and the logo is there
 * when they fall apart. Put it inside something the tree reaches (data-branch or data-fan). It waits
 * until the line has drawn the letter and all of it is on the screen, and gets ready again once it
 * has left the screen. The letter is made of squares, like the line by then.
 */
export function Sign({ letter, logo, order }: Props) {
  const sign = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"letter" | "glitch" | "logo">("letter");
  const outline = letters[letter].join("");
  const [drawn, setDrawn] = useState(outline);
  // Needs the browser, so the real outline stands in until then.
  useEffect(() => setDrawn(pixelLetter(outline)), [outline]);

  useEffect(() => {
    loadGlitchFont();
    const el = sign.current!;
    const canvasEl = canvas.current!;
    const branch = el.closest<HTMLElement>("[data-branch], [data-fan]")!;
    let grownAt = branch.dataset.grown ? 0 : Infinity;
    let visible = false;
    let started = false;
    let timers: number[] = [];
    let raf = 0;

    const change = () => {
      const { clientWidth: width, clientHeight: height } = canvasEl;
      const ctx = fitCanvas(canvasEl, width, height);
      const cell = snapCell(Math.max(6, width / 13));
      const cover = { ...COLORS, width, height, cell, seed: order * 17 + 5 };
      const startedAt = performance.now();
      const tick = (now: number) => {
        const t = range(now - startedAt, 0, CHANGE);
        drawCover(ctx, cover, glitchBeat(now), range(t, 0, 0.45), range(t, 0.55, 1));
        // The two swap while the pixels hide them.
        if (t >= 0.5) setState("logo");
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (started || !visible || grownAt === Infinity) return;
      started = true;
      if (prefersReducedMotion()) {
        setState("logo");
        return;
      }
      // On phones the letters stand below each other and arrive one by one anyway.
      const turn = window.matchMedia(SPLIT).matches ? order * NEXT : 0;
      const wait = Math.max(grownAt + DRAWN - performance.now(), READ) + turn;
      timers = [
        window.setTimeout(() => setState("glitch"), wait),
        window.setTimeout(change, wait + TEAR),
      ];
    };

    const reset = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      cancelAnimationFrame(raf);
      canvasEl.width = 0;
      started = false;
      setState("letter");
    };

    const onGrown = () => {
      grownAt = performance.now();
      start();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio > 0.9;
        if (visible) start();
        else if (!entry.isIntersecting && started) reset();
      },
      { threshold: [0, 0.91] },
    );
    branch.addEventListener("grown", onGrown);
    observer.observe(el);
    return () => {
      branch.removeEventListener("grown", onGrown);
      observer.disconnect();
      reset();
    };
  }, [order]);

  return (
    <span ref={sign} className={styles.sign} data-state={state} aria-hidden="true">
      <svg className={styles.letter} viewBox="0 0 24 24">
        <path d={drawn} fillRule="evenodd" />
      </svg>
      <svg className={styles.logo} viewBox="0 0 24 24">
        <path d={logos[logo].join("")} fillRule="evenodd" />
      </svg>
      <canvas ref={canvas} className={styles.pixels} />
    </span>
  );
}
