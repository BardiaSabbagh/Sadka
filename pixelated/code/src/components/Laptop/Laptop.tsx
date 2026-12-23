"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rise } from "@/components/Rise/Rise";
import { servicesIntro, slides } from "@/content/services";
import { easeInOut, hash, lerp, prefersReducedMotion, range } from "@/lib/math";
import { fitCanvas } from "@/lib/pixels/canvas";
import { PixelField } from "@/lib/pixels/PixelField";
import { iconCells, textCells } from "@/lib/pixels/shapes";
import { useScrollScene } from "@/lib/useScrollScene";
import type { LaptopModel } from "./laptopModel";
import styles from "./Laptop.module.css";

/** Scene timeline: move into the display, run through the slides, move back out. */
const LANDED = 0.1;
const LEAVING = 0.9;

const NOISE_CELL = 40;
const TITLE_FONT = '"Vazirmatn Variable"';

type View = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
};

function layout(width: number, height: number) {
  const wide = width >= 768;
  const iconSize = wide ? Math.min(width * 0.32, height * 0.6) : Math.min(width * 0.46, height * 0.25);
  const titleBox = wide
    ? { x: width * 0.5, y: height * 0.2, width: width * 0.42, height: height * 0.26 }
    : { x: width * 0.07, y: height * 0.36, width: width * 0.86, height: height * 0.13 };
  const cell = wide ? Math.max(4, Math.round(width / 260)) : 3;

  return slides.map((slide) => [
    ...iconCells(slide.icon, width * (wide ? 0.26 : 0.5), height * (wide ? 0.5 : 0.21), iconSize),
    ...textCells(slide.title, titleBox, cell, TITLE_FONT),
  ]);
}

/** Milliseconds for a slide to switch fully off and on. */
const SLIDE_OFF = 450;
const SLIDE_ON = 750;

/**
 * Moves the slide levels one frame towards showing only `active`: the old slide goes dark
 * first, then the new one lights up. This runs on time, not on scroll distance, so it always
 * finishes even when the visitor stops scrolling halfway.
 */
function stepLevels(levels: number[], active: number, dt: number) {
  if (prefersReducedMotion()) return levels.map((_, i) => (i === active ? 1 : 0));
  const othersDark = levels.every((level, i) => i === active || level === 0);
  return levels.map((level, i) => {
    if (i !== active) return Math.max(0, level - dt / SLIDE_OFF);
    return othersDark ? Math.min(1, level + dt / SLIDE_ON) : level;
  });
}

/** `entrance` is the PixelSeam that leads into this section. */
export function Laptop({ entrance }: { entrance?: ReactNode }) {
  const wrapper = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const model3d = useRef<HTMLCanvasElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const texts = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLHeadingElement>(null);
  const outro = useRef<HTMLParagraphElement>(null);

  const laptop = useRef<LaptopModel | null>(null);
  const field = useRef<PixelField | null>(null);
  const view = useRef<View | null>(null);
  /** How lit each slide is, 0 to 1. The first one is on from the start. */
  const levels = useRef<number[]>(slides.map((_, i) => (i === 0 ? 1 : 0)));

  /** The slide whose text has risen, or -1 while the laptop itself is on show. */
  const [shown, setShown] = useState(-1);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const pixels = new PixelField(prefersReducedMotion());
    field.current = pixels;
    const stageEl = stage.current!;
    let disposed = false;

    const build = () => {
      const width = stageEl.clientWidth;
      const height = stageEl.clientHeight;
      if (!width || !height) return;
      pixels.setGroups(layout(width, height));
      view.current = { ctx: fitCanvas(canvas.current!, width, height), width, height };
      laptop.current?.resize(width, height);
    };

    import("./laptopModel")
      .then(({ createLaptop }) => {
        if (disposed) return;
        laptop.current = createLaptop(model3d.current!, canvas.current!);
        if (view.current) laptop.current.resize(view.current.width, view.current.height);
      })
      // No WebGL: the services still show, the screen just fades in without the laptop.
      .catch((error) => console.warn("3D laptop unavailable", error));

    const resize = new ResizeObserver(build);
    // Titles are sampled from the font, so it has to be ready first.
    document.fonts
      .load(`900 100px ${TITLE_FONT}`, slides.map((s) => s.title).join(""))
      .catch(() => undefined)
      .then(() => {
        if (!disposed) resize.observe(stageEl);
      });
    return () => {
      disposed = true;
      resize.disconnect();
      laptop.current?.dispose();
      laptop.current = null;
    };
  }, []);

  useScrollScene(wrapper, ({ progress, now, dt }) => {
    const v = view.current;
    const pixels = field.current;
    if (!v || !pixels) return;

    // Straight into the display, and straight back out at the end.
    const arriving = progress < 0.5;
    const fly = easeInOut(Math.min(range(progress, 0, LANDED), 1 - range(progress, LEAVING, 1)));
    const landed = fly === 1;

    // Once the display fills the stage, the real page content takes the model's place.
    screen.current!.style.opacity = landed ? "1" : laptop.current ? "0" : String(fly);
    model3d.current!.style.visibility = landed ? "hidden" : "visible";

    const titleOpacity = 1 - range(fly, 0, 0.25);
    intro.current!.style.opacity = String(arriving ? titleOpacity : 0);
    outro.current!.style.opacity = String(arriving ? 0 : titleOpacity);
    outro.current!.style.visibility = arriving ? "hidden" : "visible";
    if (!arriving && fly < 0.25) setLeaving(true);
    // Slides: scrolling only picks the slide; the pixels change over on their own clock.
    const t = range(progress, LANDED, LEAVING) * slides.length;
    const active = Math.min(Math.floor(t), slides.length - 1);
    levels.current = stepLevels(levels.current, active, dt);
    const brightest = Math.max(...levels.current);
    levels.current.forEach((level, i) => {
      pixels.setLevel(i, level);
      const text = texts.current!.children[i] as HTMLElement;
      text.style.opacity = String(i === active ? 1 : level);
      text.style.visibility = level > 0 && landed ? "visible" : "hidden";
    });

    setShown(landed && levels.current[active] > 0.4 ? active : -1);

    const { ctx, width, height } = v;
    ctx.clearRect(0, 0, width, height);
    drawNoise(ctx, width, height, 0.05 + (1 - brightest) * 0.5, now);
    pixels.update(now, dt);
    pixels.draw(ctx);
    if (!landed) laptop.current?.render(fly);
  });

  return (
    <section ref={wrapper} className={styles.wrapper} id="services" aria-labelledby="services-title">
      <div ref={stage} className={styles.stage}>
        <h2 ref={intro} id="services-title" className={styles.intro}>
          <Rise>{servicesIntro.title}</Rise>
        </h2>
        <p ref={outro} className={styles.outro}>
          <a href="#team">
            <Rise active={leaving}>
              {servicesIntro.outro}
            </Rise>
          </a>
        </p>

        <canvas ref={model3d} className={styles.model} aria-hidden="true" />

        <div ref={screen} className={styles.screen}>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
          <div ref={texts}>
            {slides.map((slide, i) => {
              const List = slide.ordered ? "ol" : "ul";
              return (
                <article key={slide.id} className={styles.slide}>
                  <h3 className="sr-only">{slide.title}</h3>
                  <Rise as="p" active={shown === i}>
                    {slide.body}
                  </Rise>
                  {slide.points && (
                    <List className={slide.ordered ? styles.steps : styles.points}>
                      {slide.points.map((point, p) => (
                        <li key={point}>
                          <Rise active={shown === i} delay={200 + p * 110}>
                            {point}
                          </Rise>
                        </li>
                      ))}
                    </List>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
      {/* After the stage: useScrollScene needs the stage to come first. */}
      {entrance}
    </section>
  );
}

/** Dim squares behind the slides: a few while a slide is up, a storm between slides. */
function drawNoise(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  density: number,
  now: number,
) {
  const beat = prefersReducedMotion() ? 0 : Math.floor(now / 420);
  ctx.fillStyle = "#351018";
  for (let y = 0; y < height; y += NOISE_CELL) {
    for (let x = 0; x < width; x += NOISE_CELL) {
      const phase = Math.floor(hash(x, y) * 8);
      if (hash(x + 1, y + Math.floor((beat + phase) / 8) * 17) < density) {
        ctx.fillRect(x, y, NOISE_CELL - 2, NOISE_CELL - 2);
      }
    }
  }
}
