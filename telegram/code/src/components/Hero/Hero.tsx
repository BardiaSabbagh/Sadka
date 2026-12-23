"use client";

import { useEffect, useRef } from "react";
import { advantage } from "@/content/advantage";
import { site } from "@/content/site";
import { easeInOut, hash, lerp, prefersReducedMotion, range } from "@/lib/math";
import { fitCanvas, trackPointer } from "@/lib/pixels/canvas";
import { PixelField } from "@/lib/pixels/PixelField";
import {
  GLYPH_ROWS,
  LOGO_COLS,
  LOGO_ROWS,
  logoCells,
  wordCells,
  wordCols,
} from "@/lib/pixels/shapes";
import { useScrollScene } from "@/lib/useScrollScene";
import styles from "./Hero.module.css";

const LOGO = 0;
const SLOGAN = 1;

/** Zoom at the end of the dive. */
const ZOOM = 12;
/** How uneven the crimson front is, and how long a tile takes to close its gaps, in cells. */
const RAGGED = 4;
const CLOSING = 2.5;

/** The logo's own pixel grid. The dive is drawn on it, so every tile lines up with the mark. */
type Grid = { x: number; y: number; cell: number };

type View = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  grid: Grid;
  /** The point the camera dives into, in stage pixels: the centre of one grid cell. */
  focus: { x: number; y: number };
};

/** Lays out the logo above the slogan: one line on wide screens, three on phones. */
function layout(width: number, height: number) {
  const lines = width < 640 ? site.slogan : [site.slogan.join(" ")];
  const widest = Math.max(...lines.map(wordCols));
  const textCell = Math.min((width * 0.84) / widest, 11);
  const lineHeight = (GLYPH_ROWS + 2.5) * textCell;
  const textHeight = lines.length * lineHeight - 2.5 * textCell;

  const usable = height * 0.8;
  const gap = Math.max(36, height * 0.07);
  const logoCell = Math.min((usable - textHeight - gap) / LOGO_ROWS, (width * 0.56) / LOGO_COLS, 18);
  const logoWidth = logoCell * LOGO_COLS;
  const logoHeight = logoCell * LOGO_ROWS;

  const top = (height * 0.92 - (logoHeight + gap + textHeight)) / 2;
  const logoX = (width - logoWidth) / 2;

  return {
    logo: logoCells(logoX, top, logoCell),
    slogan: lines.flatMap((line, i) =>
      wordCells(
        line,
        (width - wordCols(line) * textCell) / 2,
        top + logoHeight + gap + i * lineHeight,
        textCell,
        2,
      ),
    ),
    grid: { x: logoX, y: top, cell: logoCell },
    focus: {
      x: logoX + (Math.floor(LOGO_COLS * 0.42) + 0.5) * logoCell,
      y: top + (Math.floor(LOGO_ROWS * 0.66) + 0.5) * logoCell,
    },
  };
}

export function Hero() {
  const wrapper = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const credit = useRef<HTMLParagraphElement>(null);
  const reveal = useRef<HTMLDivElement>(null);
  const revealText = useRef<HTMLDivElement>(null);

  const field = useRef<PixelField | null>(null);
  const view = useRef<View | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    const stageEl = stage.current!;
    const pixels = new PixelField(prefersReducedMotion());
    field.current = pixels;
    startedAt.current = performance.now();

    const build = () => {
      const width = stageEl.clientWidth;
      const height = stageEl.clientHeight;
      const shapes = layout(width, height);
      pixels.setGroups([shapes.logo, shapes.slogan]);
      pixels.pointerRadius = width < 640 ? 44 : 72;
      view.current = {
        ctx: fitCanvas(canvas.current!, width, height),
        width,
        height,
        grid: shapes.grid,
        focus: shapes.focus,
      };
    };
    build();

    const resize = new ResizeObserver(build);
    resize.observe(stageEl);
    const untrack = trackPointer(stageEl, pixels, (x, y) => {
      const box = stageEl.getBoundingClientRect();
      return { x: x - box.left, y: y - box.top };
    });
    return () => {
      resize.disconnect();
      untrack();
    };
  }, []);

  useScrollScene(wrapper, ({ progress, now, dt }) => {
    const v = view.current;
    const pixels = field.current;
    if (!v || !pixels) return;

    // 1. Assemble: blank, then the logo, then the slogan. Scrolling early skips the wait.
    const age = prefersReducedMotion() || progress > 0.02 ? Infinity : now - startedAt.current;
    pixels.setLevel(LOGO, range(age, 700, 3600));
    pixels.setLevel(SLOGAN, range(age, 2300, 4600));
    const textOpacity = String(range(age, 4300, 5000) * (1 - range(progress, 0, 0.08)));
    hint.current!.style.opacity = textOpacity;
    credit.current!.style.opacity = textOpacity;

    // 2. Dive: the camera flies into the pixels of the mark.
    const dive = range(progress, 0, 0.72);
    const zoom = 1 + (ZOOM - 1) * dive ** 2.4;
    const pull = easeInOut(range(dive, 0, 0.6));
    const cx = lerp(v.focus.x, v.width / 2, pull);
    const cy = lerp(v.focus.y, v.height / 2, pull);

    // 3. Take over: the pixels of the grid turn crimson, outwards from where we dive in,
    //    until the whole stage is one colour. The next text lies behind them: it shows only
    //    through the crimson tiles and comes closer with the same camera.
    const full = progress >= 0.74;
    const { style } = reveal.current!;
    style.background = full ? "var(--accent)" : "none";
    revealText.current!.style.transform = full
      ? "none"
      : `translate(${cx - v.width / 2}px, ${cy - v.height / 2}px) scale(${zoom / ZOOM})`;
    if (full) {
      style.visibility = "visible";
      style.clipPath = "none";
    }

    const { ctx } = v;
    ctx.clearRect(0, 0, v.width, v.height);
    if (full) return;

    pixels.update(now, dt);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-v.focus.x, -v.focus.y);
    pixels.draw(ctx);
    const halfView = Math.hypot(v.width, v.height) / 2 / v.grid.cell;
    const reach = halfView / ZOOM + RAGGED + CLOSING + 1;
    const front = reach * range(progress, 0.22, 0.72) ** 1.4;
    let windows = "";
    if (front > 0) {
      // Only the tiles over the text have to let it through.
      const text = revealText.current!;
      const scale = zoom / ZOOM;
      const textTop = cy + ((text.firstElementChild as HTMLElement).offsetTop - v.height / 2) * scale;
      const textBottom = 2 * cy - textTop;
      const textSide = (v.width / 2) * Math.min(scale, 1);
      drawTakeover(ctx, v.grid, v.focus, halfView / zoom, front, (x, y, size) => {
        const left = cx + (x - v.focus.x) * zoom;
        const top = cy + (y - v.focus.y) * zoom;
        const side = (size * zoom).toFixed(1);
        if (top > textBottom || top + size * zoom < textTop) return;
        if (left > cx + textSide || left + size * zoom < cx - textSide) return;
        windows += `M${left.toFixed(1)} ${top.toFixed(1)}h${side}v${side}h-${side}z`;
      });
    }
    ctx.restore();
    style.visibility = windows ? "visible" : "hidden";
    if (windows) style.clipPath = `path("${windows}")`;
  });

  return (
    <section ref={wrapper} className={styles.wrapper} id="top">
      <div ref={stage} className={styles.stage}>
        <h1 className="sr-only">
          {site.nameFa} <span lang="en">{site.nameEn}</span>: <span lang="en">{site.slogan.join(" ")}</span>
        </h1>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        <p ref={credit} className={styles.credit} lang="en" dir="ltr">
          {site.credit}
        </p>
        <p ref={hint} className={styles.hint}>
          <span>{site.scrollHintFa}</span>
          <span lang="en" dir="ltr" className={styles.hintEn}>
            {site.scrollHintEn}
          </span>
          <span className={styles.drop} aria-hidden="true" />
        </p>
        <div ref={reveal} className={styles.reveal}>
          <div ref={revealText} className={styles.revealText}>
            <h2 className="title">{advantage.title}</h2>
            <p className={styles.lead}>{advantage.lead}</p>
            <p className={styles.body}>{advantage.body}</p>
          </div>
        </div>
      </div>
      <span id="advantage" className={styles.anchor} />
    </section>
  );
}

/**
 * Crimson tiles on the logo grid. Called inside the camera transform, so they zoom with the
 * mark. A new tile has the same size and gap as a logo pixel, then grows to close the gap.
 */
function drawTakeover(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  focus: { x: number; y: number },
  /** Distance from the focus to the stage corner, in cells. */
  view: number,
  front: number,
  /** Called with every tile drawn, in the same coordinates. */
  onTile: (x: number, y: number, size: number) => void,
) {
  const { cell } = grid;
  const col = Math.floor((focus.x - grid.x) / cell);
  const row = Math.floor((focus.y - grid.y) / cell);
  const span = Math.ceil(Math.min(view * 2, front)) + 1;
  for (let r = row - span; r <= row + span; r++) {
    for (let c = col - span; c <= col + span; c++) {
      const age = front - Math.hypot(c - col, r - row) - hash(c, r) * RAGGED;
      if (age <= 0) continue;
      const closed = range(age, 0, CLOSING);
      const x = grid.x + c * cell;
      const y = grid.y + r * cell;
      ctx.fillStyle = "#090607";
      ctx.fillRect(x, y, cell, cell);
      ctx.globalAlpha = lerp(0.8 + hash(r, c) * 0.2, 1, closed);
      ctx.fillStyle = "#c51e3a";
      const size = cell * lerp(0.88, 1.01, closed);
      ctx.fillRect(x, y, size, size);
      ctx.globalAlpha = 1;
      onTile(x, y, size);
    }
  }
}