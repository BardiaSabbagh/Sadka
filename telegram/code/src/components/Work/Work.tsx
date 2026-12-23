"use client";

import { useState, type ReactNode } from "react";
import { Rise } from "@/components/Rise/Rise";
import { TextWall } from "@/components/TextWall/TextWall";
import { projects, workIntro, type Project } from "@/content/projects";
import { Mosaic } from "./Mosaic";
import styles from "./Work.module.css";

/** `entrance` is the PixelSeam that leads into this section. */
export function Work({ entrance }: { entrance?: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby="work-title">
      <TextWall />
      {entrance}
      <header className={styles.header}>
        <Rise as="h2" id="work-title" className="title">
          {workIntro.title}
        </Rise>
        <Rise as="p" delay={150} className={styles.forMouse}>{workIntro.body}</Rise>
        <Rise as="p" delay={150} className={styles.forTouch}>{workIntro.bodyTouch}</Rise>
      </header>
      <div className={styles.grid}>
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}

/** Mouse: lit while hovered. Touch and keyboard: the cover is a toggle button. */
function ProjectCard({ project }: { project: Project }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);

  return (
    <article className={styles.project}>
      <button
        type="button"
        className={styles.cover}
        aria-pressed={pinned}
        aria-label={`نمایش تصویر ${project.titleFa}`}
        onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => setPinned((v) => !v)}
      >
        <img src={project.image} alt={project.alt} />
        <span
          className={styles.coverLine}
          lang={project.coverLang}
          dir={project.coverLang === "en" ? "ltr" : "rtl"}
          style={{ color: project.ink }}
        >
          {project.coverLine}
        </span>
        <Mosaic src={project.image} revealed={hovered || pinned} />
      </button>
      <div className={styles.caption}>
        <h3>
          <Rise>{project.titleFa}</Rise>{" "}
          <span lang="en" dir="ltr" className={styles.titleEn}>
            <Rise>{project.titleEn}</Rise>
          </span>
        </h3>
        <Rise as="p">
          {project.kind}
        </Rise>
      </div>
    </article>
  );
}
