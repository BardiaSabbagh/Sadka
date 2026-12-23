"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/content/projects";
import styles from "./Work.module.css";

/**
 * See-through at rest. With the mouse on it, focused or tapped, the solid picture opens as a circle
 * from that point and comes closer.
 */
export function Photo({ project }: { project: Project }) {
  const button = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);

  const aim = (e: PointerEvent) => {
    const box = button.current!.getBoundingClientRect();
    button.current!.style.setProperty("--x", `${((e.clientX - box.left) / box.width) * 100}%`);
    button.current!.style.setProperty("--y", `${((e.clientY - box.top) / box.height) * 100}%`);
  };

  // A tap anywhere else lets it sink back.
  useEffect(() => {
    if (!shown) return;
    const close = (e: Event) => {
      if (!button.current!.contains(e.target as Node)) setShown(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [shown]);

  const picture = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={project.image} alt="" draggable={false} />
      {project.cover && (
        <span
          className={styles.cover}
          lang={project.cover.lang}
          dir={project.cover.lang === "en" ? "ltr" : "rtl"}
          style={{ color: project.cover.ink }}
        >
          {project.cover.line}
        </span>
      )}
    </>
  );

  return (
    <button
      ref={button}
      type="button"
      className={styles.photo}
      aria-label={`نمایش تصویر ${project.titleFa}: ${project.alt}`}
      aria-pressed={shown}
      data-shown={shown}
      onPointerEnter={(e) => {
        aim(e);
        if (e.pointerType === "mouse") setShown(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        aim(e);
        setShown(false);
      }}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setShown(true)}
      onBlur={() => setShown(false)}
      onClick={(e) => {
        // The mouse has opened it already.
        if ((e.nativeEvent as globalThis.PointerEvent).pointerType !== "mouse") setShown(!shown);
      }}
    >
      <span className={styles.faint}>{picture}</span>
      <span className={styles.solid}>{picture}</span>
    </button>
  );
}
