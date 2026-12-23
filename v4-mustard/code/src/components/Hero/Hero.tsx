"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { LOGO_PATHS } from "@/lib/logo";
import { lerp, prefersReducedMotion, range } from "@/lib/math";
import { useScrollScene } from "@/lib/useScrollScene";
import styles from "./Hero.module.css";

/**
 * First page: the round logo with the name and slogan under it. Its pieces come together on load,
 * and scrolling plays that backwards, last piece first, while the page dives into the circle:
 * it has the colour of the next section, grows until it fills the screen, and that section is
 * already waiting underneath (see .wrapper in Advantages.module.css).
 */
/** Share of the scroll at which each piece (stem, arm, base, toe) starts to leave. */
const LEAVES = [0.22, 0.16, 0.07, 0];
/** Share of the scroll one piece needs to leave. */
const LEAVING = 0.42;

export function Hero() {
  const wrapper = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);

  useScrollScene(wrapper, ({ progress }) => {
    const stageEl = stage.current!;
    const markEl = mark.current!;
    const covered = progress > 0.995;
    stageEl.style.pointerEvents = covered ? "none" : "";

    if (prefersReducedMotion()) {
      stageEl.style.opacity = String(1 - progress);
      return;
    }
    stageEl.style.opacity = covered ? "0" : "1";

    const { offsetWidth: w, offsetHeight: h } = stageEl;
    const start = markEl.clientWidth / 2;
    const centre = disc.current!.offsetHeight * 0.4;
    const full = Math.hypot(w / 2, Math.max(centre, h - centre)) + 4;
    const dive = range(progress, 0, 0.9) ** 2;

    disc.current!.style.clipPath = `circle(${lerp(start, full, dive).toFixed(1)}px at 50% 40%)`;
    markEl.style.transform = `translate(-50%, -50%) scale(${(1 + dive * 5).toFixed(3)})`;
    [...markEl.children].forEach((piece, i) => {
      // Slow at first, then faster: the arrival in reverse.
      const out = range(progress, LEAVES[i], LEAVES[i] + LEAVING) ** 2;
      (piece as SVGGElement).style.setProperty("--out", out.toFixed(4));
    });
  });

  return (
    <section ref={wrapper} className={styles.wrapper} id="top" data-tone="cream">
      <div ref={stage} className={`${styles.stage} cream`}>
        <div className={styles.text}>
          <h1 lang="en" dir="ltr" className={styles.name}>
            {site.nameEn}
          </h1>
          <p lang="en" dir="ltr" className={styles.slogan}>
            {site.slogan}
          </p>
        </div>
        <div className={styles.foot}>
          <a href="#advantage" className={styles.hint}>
            {site.scrollHint}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4v16M6 14l6 6 6-6" />
            </svg>
          </a>
          <p lang="en" dir="ltr" className={styles.credit}>
            {site.credit}
          </p>
        </div>
        <div ref={disc} className={styles.disc} aria-hidden="true" />
        <svg ref={mark} className={styles.mark} viewBox="0 0 595 595" aria-hidden="true">
          {LOGO_PATHS.map((d) => (
            <g key={d} className={styles.piece}>
              <path d={d} />
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
