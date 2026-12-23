"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { range } from "@/lib/math";
import { fitCanvas } from "@/lib/pixels/canvas";
import { drawCover, glitchBeat, loadGlitchFont, snapCell, type Colors } from "@/lib/pixels/glitch";
import { useFinishScroll } from "@/lib/useFinishScroll";
import { useScrollScene } from "@/lib/useScrollScene";
import styles from "./GlitchCover.module.css";

/** Scene timeline: the tiles come in from START, and are gone at END. */
const START = 0.04;
const END = 0.96;

type Props = Colors & {
  /** The section before. It stands still from its end until the transition is over. */
  children: ReactNode;
  /** Link target for that section. It sits on a marker: links cannot find a stuck section. */
  id: string;
  seed: number;
};

/**
 * Full-screen transition with the page standing still. Letters and tiles of both colours take
 * over the screen from the bottom; behind them the sections swap places; then the tiles
 * dissolve. Stop scrolling halfway and it finishes by itself.
 *
 * The section after has to lie underneath, also standing still, for a scroll length of
 * var(--hold). SidePass does that.
 */
export function GlitchCover({ children, id, seed, ...colors }: Props) {
  const held = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<{ ctx: CanvasRenderingContext2D; width: number; height: number } | null>(null);
  const drawn = useRef("");

  useEffect(() => {
    const el = stage.current!;
    const section = held.current!;
    const resize = new ResizeObserver(() => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      section.style.setProperty("--height", `${section.offsetHeight}px`);
      view.current = { ctx: fitCanvas(canvas.current!, width, height), width, height };
      drawn.current = "";
    });
    resize.observe(el);
    resize.observe(section);
    loadGlitchFont();
    return () => resize.disconnect();
  }, []);

  useFinishScroll(track, START, END);

  useScrollScene(track, ({ progress, now }) => {
    held.current!.dataset.done = String(progress >= 0.5);

    const v = view.current;
    if (!v) return;
    const { ctx, width, height } = v;
    const grow = range(progress, START, 0.48);
    const fade = range(progress, 0.52, END);
    const beat = glitchBeat(now);

    const state = `${progress.toFixed(3)} ${beat}`;
    if (state === drawn.current) return;
    drawn.current = state;

    const cell = snapCell(width < 640 ? 20 : 30);
    drawCover(ctx, { ...colors, seed, width, height, cell }, beat, grow, fade);
  });

  // Keyboard users who tab back into the held section are taken to its end.
  const showHeld = () => {
    if (held.current!.dataset.done !== "true") return;
    window.scrollBy(0, track.current!.getBoundingClientRect().top);
  };

  return (
    <div className={styles.scene}>
      <span id={id} className={styles.marker} />
      <div ref={held} className={styles.held} onFocus={showHeld}>
        {children}
      </div>
      <div ref={track} className={styles.track} aria-hidden="true">
        <div ref={stage} className={styles.stage}>
          <canvas ref={canvas} className={styles.canvas} />
        </div>
      </div>
    </div>
  );
}