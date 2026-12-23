"use client";

import { useRef } from "react";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { projects, workIntro } from "@/content/projects";
import { useSeen } from "@/lib/useSeen";
import { Photo } from "./Photo";
import styles from "./Work.module.css";

/** The rows of the grid; see Work.module.css. */
const ROWS = ["first", "second", "second", "second", "third", "third"];

/** Six works in different sizes. At rest they sink into the background; see Photo. */
export function Work() {
  const lead = useRef<HTMLParagraphElement>(null);
  const seen = useSeen(lead);

  return (
    <section className={`${styles.section} navy`} data-tone="navy" id="work" aria-labelledby="work-title">
      <Tree />
      <Title id="work-title" drop={-0.05} script="نمونه" heavy="کارها" shift={1} />
      <p ref={lead} className={styles.lead} data-loop data-on={seen}>
        <span>{workIntro.body}</span>
      </p>
      <div className={styles.grid}>
        <i className={styles.lane} data-lane />
        {projects.map((project, i) => (
          <article key={project.id} data-drop={ROWS[i]}>
            <Photo project={project} />
            <h3>
              {project.titleFa} <span lang="en">{project.titleEn}</span>
            </h3>
            <p className="small">{project.kind}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
