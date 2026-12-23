"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rise } from "@/components/Rise/Rise";
import { Tree } from "@/components/Tree/Tree";
import { projects, workIntro, type Project } from "@/content/projects";
import { drawGlass } from "@/lib/glass";
import styles from "./Work.module.css";

/** `entrance` is the PixelSeam that leads into this section. */
export function Work({ entrance }: { entrance?: ReactNode }) {
  return (
    <section className={`${styles.section} navy`} data-tone="navy" id="work" aria-labelledby="work-title">
      {entrance}
      <Tree wear={1} />
      <header className={`${styles.header} knot`} data-loop>
        <h2 id="work-title" className="title" data-bud>
          <Rise order={0}>{workIntro.title}</Rise>
        </h2>
        <p>
          <Rise order={1}>{workIntro.body}</Rise>
        </p>
      </header>
      <div className={styles.grid}>
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} seed={i} />
        ))}
      </div>
    </section>
  );
}

/**
 * At rest the photo lies under liquid glass (lib/glass.ts) and is see-through, so it sinks into the
 * background. Mouse or keyboard focus lifts the glass off and makes the photo solid and larger; a
 * tap keeps it so.
 */
function ProjectCard({ project, seed }: { project: Project; seed: number }) {
  const [pinned, setPinned] = useState(false);
  const photo = useRef<HTMLImageElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);
  const { cover } = project;

  useEffect(() => {
    const photoEl = photo.current!;
    const glassEl = glass.current!;
    const draw = () => {
      if (!photoEl.complete || !photoEl.naturalWidth) return;
      const radius = parseFloat(getComputedStyle(glassEl.parentElement!).borderTopLeftRadius);
      drawGlass(glassEl, photoEl, radius, seed + 1);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(glassEl);
    photoEl.addEventListener("load", draw);
    return () => {
      observer.disconnect();
      photoEl.removeEventListener("load", draw);
    };
  }, [seed]);

  return (
    <article className="leaf" data-branch>
      <button
        type="button"
        className={styles.cover}
        data-bud
        aria-pressed={pinned}
        aria-label={`نمایش تصویر ${project.titleFa}`}
        onClick={() => setPinned((v) => !v)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPinned(false)}
      >
        <img ref={photo} src={project.image} alt={project.alt} loading="lazy" />
        <canvas ref={glass} className={styles.glass} aria-hidden="true" />
        {cover && (
          <span
            className={styles.coverLine}
            lang={cover.lang}
            dir={cover.lang === "en" ? "ltr" : "rtl"}
            style={{ color: cover.ink }}
          >
            {cover.line}
          </span>
        )}
      </button>
      <div className={styles.caption}>
        <h3>
          <Rise order={0}>
            {project.titleFa} <span lang="en">{project.titleEn}</span>
          </Rise>
        </h3>
        <p>
          <Rise order={1}>{project.kind}</Rise>
        </p>
      </div>
    </article>
  );
}
