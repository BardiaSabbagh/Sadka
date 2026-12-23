"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { SPLIT } from "@/components/Tree/measure";
import { channels, type Channel, type ChannelId } from "@/content/channels";
import { prefersReducedMotion, range } from "@/lib/math";
import { fitCanvas } from "@/lib/pixels/canvas";
import { drawCover, glitchBeat, loadGlitchFont, snapCell } from "@/lib/pixels/glitch";
import { ChannelIcon } from "./ChannelIcon";
import styles from "./Contact.module.css";

/** SADKA is read first, then the letters change one after another. Times in milliseconds. */
const READ = 1500;
const NEXT = 380;
const TEAR = 420;
const CHANGE = 1000;

/** Navy and cream tiles with mustard letters, the same as between the sections. */
const COLORS = { from: "#001520", to: "#ece1c2", fromInk: "#d19a2a", toInk: "#001520" };

/**
 * The end of the line, with the ending of Version 4: big SADKA, and every letter glitches into a way
 * to reach us. On wide screens the line spreads into the five letters; on phones it reaches the row
 * as a whole. A letter changes once the line has reached it and nearly all of the row is on screen.
 * The address itself only shows while the mouse is on it, or after a tap or Enter; one at a time.
 */
export function Channels() {
  const word = useRef<HTMLUListElement>(null);
  const [wide, setWide] = useState(true);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState<ChannelId | null>(null);

  useEffect(() => {
    const media = window.matchMedia(SPLIT);
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    loadGlitchFont();
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Starts when nearly all of it is visible; gets ready again once it is gone.
        if (entry.intersectionRatio > 0.9) setVisible(true);
        else if (!entry.isIntersecting) setVisible(false);
      },
      { threshold: [0, 0.91] },
    );
    observer.observe(word.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !word.current!.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <ul ref={word} className={styles.word} data-fan={wide ? undefined : ""}>
      {channels.map((channel, i) => (
        <Letter
          key={channel.id}
          channel={channel}
          order={i}
          fan={wide}
          visible={visible}
          open={open === channel.id}
          onOpen={(on) => setOpen(on ? channel.id : null)}
        />
      ))}
    </ul>
  );
}

type State = "letter" | "glitch" | "banner";

type LetterProps = {
  channel: Channel;
  order: number;
  /** Whether the line reaches this letter itself, or the row as a whole. */
  fan: boolean;
  visible: boolean;
  open: boolean;
  onOpen: (open: boolean) => void;
};

function Letter({ channel, order, fan, visible, open, onOpen }: LetterProps) {
  const place = useRef<HTMLLIElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [grown, setGrown] = useState(false);
  const [state, setState] = useState<State>("letter");

  // The line marks what it reaches with data-grown and a "grown" event: here the letter or the row.
  useEffect(() => {
    const el = place.current!;
    const reached = fan ? el : el.parentElement!;
    const check = () => setGrown(reached.dataset.grown === "true");
    check();
    reached.addEventListener("grown", check);
    return () => reached.removeEventListener("grown", check);
  }, [fan]);

  const start = visible && grown;

  useEffect(() => {
    if (!start) {
      setState("letter");
      return;
    }
    if (prefersReducedMotion()) {
      setState("banner");
      return;
    }
    let raf = 0;
    const el = canvas.current!;

    const change = () => {
      const { clientWidth: width, clientHeight: height } = el;
      const ctx = fitCanvas(el, width, height);
      const cell = snapCell(Math.max(6, width / 13));
      const startedAt = performance.now();
      const tick = (now: number) => {
        const t = range(now - startedAt, 0, CHANGE);
        const beat = glitchBeat(now);
        drawCover(ctx, { ...COLORS, width, height, cell, seed: order * 17 + 5 }, beat, range(t, 0, 0.45), range(t, 0.55, 1));
        // The two swap while the pixels hide them.
        if (t >= 0.5) setState("banner");
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const tear = window.setTimeout(() => setState("glitch"), READ + order * NEXT);
    const pixels = window.setTimeout(change, READ + order * NEXT + TEAR);
    return () => {
      window.clearTimeout(tear);
      window.clearTimeout(pixels);
      cancelAnimationFrame(raf);
      el.width = 0;
    };
  }, [start, order]);

  const panel = `channel-${channel.id}`;

  return (
    <li
      ref={place}
      className={styles.place}
      data-fan={fan ? "" : undefined}
      data-reached={grown}
      data-state={state}
      data-open={open && state === "banner"}
      style={{ "--order": order } as CSSProperties}
      // Not "enter": the tile may slide in or appear under a mouse that is already there.
      onPointerMove={(e) => e.pointerType === "mouse" && !open && onOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onOpen(false)}
    >
      <span className={styles.letter} aria-hidden="true">
        {channel.letter}
      </span>
      <button
        type="button"
        className={styles.banner}
        aria-expanded={open}
        aria-controls={panel}
        // The mouse has opened it already.
        onClick={(e) => onOpen((e.nativeEvent as PointerEvent).pointerType === "mouse" || !open)}
      >
        <span className={styles.mark} aria-hidden="true">
          {channel.letter}
        </span>
        <ChannelIcon name={channel.id} />
        <span className={styles.app}>{channel.name}</span>
      </button>
      <div id={panel} className={styles.panel}>
        <div className={styles.sheet}>
          {channel.links.map(({ person, text, href }) => (
            <a
              key={href}
              href={href}
              {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
            >
              {person && <span>{person}</span>}
              {/* A long address breaks before its @. */}
              <bdi dir="ltr">
                {text.split(/(?=@)/).map((part) => (
                  <Fragment key={part}>
                    {part}
                    <wbr />
                  </Fragment>
                ))}
              </bdi>
            </a>
          ))}
          {!channel.links.length && <p>به‌زودی</p>}
        </div>
      </div>
      <canvas ref={canvas} className={styles.pixels} aria-hidden="true" />
    </li>
  );
}
