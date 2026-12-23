"use client";

import { useRef } from "react";
import { Sculpture } from "@/components/Sculpture/Sculpture";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { site } from "@/content/site";
import { team } from "@/content/team";
import { useActive } from "@/lib/useActive";
import styles from "./Team.module.css";

/**
 * On wide screens one sculpture stays in place and turns into the emblem of whoever is being read
 * about. On small screens everyone has their own.
 */
export function Team() {
  const list = useRef<HTMLUListElement>(null);
  const active = useActive(list);

  return (
    <section className={`${styles.section} cream`} data-tone="cream" id="team" aria-labelledby="team-title">
      <Tree />
      <div className={styles.head}>
        <Title id="team-title" drop={0.43} script="تیم" heavy="سدکا" shift={0.7} />
      </div>
      <div className={styles.body}>
        <i className={styles.lane} data-lane />
        <ul ref={list} className={styles.list}>
          {team.map((member, i) => (
            <li key={member.id} data-branch data-active={i === active}>
              <div className={styles.own}>
                <Sculpture shape={member.emblem} slabs={14} depth={0.26} on="cream" />
              </div>
              <h3>{member.name}</h3>
              <p className={`${styles.role} small`} data-bud="top">
                {member.roleFa}
                <span lang="en" dir="ltr">
                  {member.roleEn}
                </span>
              </p>
              <p className={styles.bio}>{member.bio}</p>
            </li>
          ))}
        </ul>
        <div className={styles.stage}>
          <Sculpture shape={team[active].emblem} slabs={18} depth={0.26} on="cream" />
        </div>
      </div>
      <p className={styles.band} lang="en" dir="ltr" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i}>{site.slogan}</span>
        ))}
      </p>
    </section>
  );
}
