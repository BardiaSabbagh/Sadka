"use client";

import { useRef } from "react";
import { Tree } from "@/components/Tree/Tree";
import { Typed } from "@/components/Typed/Typed";
import { site } from "@/content/site";
import { team, teamIntro, type Member } from "@/content/team";
import { useGrown } from "@/lib/useGrown";
import { Emblem } from "./Emblem";
import styles from "./Team.module.css";

/** Enough to cover a 4K screen; the section cuts off the rest. */
const backdrop = `${site.slogan} ${site.nameEn} `.repeat(1500);

/** Every member hangs on a branch, right and left in turn. */
export function Team() {
  return (
    <section className={`${styles.section} cream`} data-tone="cream" id="team" aria-labelledby="team-title">
      <p className={styles.backdrop} aria-hidden="true" lang="en" dir="ltr">
        {backdrop}
      </p>
      <Tree leaves="down" />
      <h2 id="team-title" className={`${styles.title} title knot bloom`} data-loop>
        {teamIntro.title}
      </h2>
      <ul className={styles.list}>
        {team.map((member) => (
          <MemberCard key={member.id} member={member} />
        ))}
      </ul>
    </section>
  );
}

/** The text types itself once the branch has arrived. */
function MemberCard({ member }: { member: Member }) {
  const card = useRef<HTMLLIElement>(null);
  const grown = useGrown(card);
  return (
    <li ref={card} className={`${styles.card} navy leaf`} data-branch>
      <div className={styles.person} data-bud>
        <Emblem name={member.emblem} className={styles.emblem} />
        <p>
          <span>{member.roleFa}</span>
          <span lang="en" dir="ltr" className={styles.roleEn}>
            {member.roleEn}
          </span>
        </p>
      </div>
      <h3 className={styles.name}>
        <Typed text={member.name} active={grown} speed={45} delay={900} />
      </h3>
      <p>
        <Typed text={member.bio} active={grown} speed={10} delay={1500} />
      </p>
    </li>
  );
}
