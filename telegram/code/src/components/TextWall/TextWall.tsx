"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import styles from "./TextWall.module.css";

const FONT = '"Handjet Variable"';
const PHRASE = `${site.nameEn}  ${site.slogan.join(" ")}  `;
const ROWS = 8;
const ROW_HEIGHT = 17;
const FONT_SIZE = 15;

/** Draws one repeatable tile of the slogan, each row shifted against the last. */
function drawTile(color: string) {
  const font = `600 ${FONT_SIZE}px ${FONT}`;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(PHRASE).width);
  canvas.width = width * 2;
  canvas.height = ROWS * ROW_HEIGHT * 2;
  ctx.scale(2, 2);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  for (let row = 0; row < ROWS; row++) {
    const shift = (((row * 3) % ROWS) * width) / ROWS;
    const y = (row + 0.5) * ROW_HEIGHT;
    ctx.fillText(PHRASE, shift, y);
    ctx.fillText(PHRASE, shift - width, y);
  }
  return { url: `url(${canvas.toDataURL()})`, width };
}

/**
 * Fills its section with the slogan. The tile is drawn once and repeated by CSS, so any
 * height costs the same. A brighter copy shows around the mouse.
 * The section needs `position: relative; isolation: isolate`.
 */
export function TextWall() {
  const wall = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wall.current!;
    const section = el.parentElement!;
    let disposed = false;

    document.fonts
      .load(`600 ${FONT_SIZE}px ${FONT}`)
      .catch(() => undefined)
      .then(() => {
        if (disposed) return;
        const dim = drawTile("#2c131a");
        el.style.setProperty("--dim", dim.url);
        el.style.setProperty("--lit", drawTile("#c51e3a").url);
        el.style.setProperty("--tile", `${dim.width}px ${ROWS * ROW_HEIGHT}px`);
      });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - box.left}px`);
      el.style.setProperty("--y", `${e.clientY - box.top}px`);
      el.dataset.lit = "true";
    };
    const onLeave = () => {
      el.dataset.lit = "false";
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      disposed = true;
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wall} className={styles.wall} aria-hidden="true">
      <div className={styles.dim} />
      <div className={styles.spot}>
        <div className={styles.lit} />
      </div>
    </div>
  );
}
