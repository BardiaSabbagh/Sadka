"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Rise } from "@/components/Rise/Rise";
import { Typed } from "@/components/Typed/Typed";
import { TextWall } from "@/components/TextWall/TextWall";
import { team, teamIntro } from "@/content/team";
import { easeInOut, lerp, prefersReducedMotion, range } from "@/lib/math";
import { useViewFrame } from "@/lib/useViewFrame";
import { Emblem } from "./Emblem";
import styles from "./Team.module.css";

const persian = new Intl.NumberFormat("fa-IR");

/**
 * A row of cards that scrolls past like any other section. It starts small and grows as it
 * reaches the middle of the screen. Arrows, a swipe or a trackpad move between members.
 * `entrance` is the PixelSeam that leads into this section.
 */
export function Team({ entrance }: { entrance?: ReactNode }) {
  const track = useRef<HTMLOListElement>(null);
  const grow = useRef("");
  const [active, setActive] = useState(0);
  /** Typing waits until the cards are in view. */
  const [arrived, setArrived] = useState(false);

  useViewFrame(track, (rect) => {
    const screen = window.innerHeight;
    const distance = Math.abs(rect.top + rect.height / 2 - screen / 2);
    const near = prefersReducedMotion() ? 1 : 1 - range(distance, screen * 0.12, screen * 0.6);
    const next = lerp(0.66, 1, easeInOut(near)).toFixed(3);
    if (next !== grow.current) {
      grow.current = next;
      track.current!.style.setProperty("--grow", next);
    }
    if (near > 0.4) setArrived(true);
  });

  // The card closest to the middle of the row is the active one.
  useEffect(() => {
    const el = track.current!;
    const onScroll = () => {
      const middle = el.getBoundingClientRect().left + el.clientWidth / 2;
      const distances = [...el.children].map((card) => {
        const box = card.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - middle);
      });
      setActive(distances.indexOf(Math.min(...distances)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (index: number) => {
    const el = track.current!;
    const card = el.children[index] as HTMLElement;
    const row = el.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    el.scrollBy({
      left: box.left + box.width / 2 - (row.left + row.width / 2),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section className={styles.section} id="team" aria-labelledby="team-title">
      <TextWall />
      {entrance}
      <Rise as="h2" id="team-title" className={styles.title}>
        {teamIntro.title}
      </Rise>

      <ol ref={track} className={styles.track}>
        {team.map((member, i) => (
          <li key={member.id} className={styles.slot}>
            <article
              className={styles.card}
              data-active={i === active}
              onClick={() => i !== active && goTo(i)}
            >
              <h3 className={styles.name}>
                <Typed active={arrived && i === active} speed={65} delay={250}>
                  {member.name}
                </Typed>
              </h3>
              <p className={styles.bio}>
                <Typed active={arrived && i === active} speed={17} delay={1500}>
                  {member.bio}
                </Typed>
              </p>
              <div className={styles.person}>
                <Emblem name={member.emblem} className={styles.emblem} />
                <p>
                  <span>{member.roleFa}</span>
                  <span lang="en" dir="ltr" className={styles.roleEn}>
                    {member.roleEn}
                  </span>
                </p>
              </div>
            </article>
          </li>
        ))}
      </ol>
      <div className={styles.controls}>
        <button
          type="button"
          aria-label="عضو قبلی"
          aria-disabled={active === 0}
          onClick={() => active > 0 && goTo(active - 1)}
        >
          <Chevron />
        </button>
        <p aria-live="polite">
          {persian.format(active + 1)} از {persian.format(team.length)}
        </p>
        <button
          type="button"
          aria-label="عضو بعدی"
          aria-disabled={active === team.length - 1}
          onClick={() => active < team.length - 1 && goTo(active + 1)}
        >
          <Chevron next />
        </button>
      </div>
    </section>
  );
}

/** Pixel chevron. In RTL "next" points left. */
function Chevron({ next = false }: { next?: boolean }) {
  return (
    <svg viewBox="0 0 8 10" width="16" height="20" fill="currentColor" aria-hidden="true">
      <g transform={next ? "translate(8 0) scale(-1 1)" : undefined}>
        <path d="M1 0h2v2H1zM3 2h2v2H3zM5 4h2v2H5zM3 6h2v2H3zM1 8h2v2H1z" />
      </g>
    </svg>
  );
}
