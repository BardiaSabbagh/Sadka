"use client";

import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { site } from "@/content/site";
import { team, teamIntro } from "@/content/team";
import { prefersReducedMotion } from "@/lib/math";
import { Emblem } from "./Emblem";
import { Typed } from "@/components/Typed/Typed";
import styles from "./Team.module.css";

const persian = new Intl.NumberFormat("fa-IR");
/** Enough to cover a 4K screen and the pixels below it; the rest is cut off. */
const backdrop = `${site.slogan} ${site.nameEn} `.repeat(1700);
/** How long each member stays before the next one, in milliseconds. */
const STAY = 10000;

/**
 * Members change by themselves and with the buttons or a swipe, never by scrolling.
 * The page only holds here for a moment: see .wrapper in the CSS module.
 */
export function Team() {
  const stage = useRef<HTMLDivElement>(null);
  const touchX = useRef(0);
  const [current, setCurrent] = useState(0);
  const [inView, setInView] = useState(false);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) setAuto(false);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.5,
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  const running = auto && inView && !held;
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setCurrent((i) => (i + 1) % team.length), STAY);
    return () => window.clearTimeout(timer);
  }, [running, current]);

  const move = (by: number) => setCurrent((i) => (i + by + team.length) % team.length);

  const onTouchEnd = (e: TouchEvent) => {
    const moved = e.changedTouches[0].clientX - touchX.current;
    // RTL: the next card waits on the left, so dragging right brings it in.
    if (Math.abs(moved) > 50) move(moved > 0 ? 1 : -1);
  };

  return (
    <section className={`${styles.wrapper} cream`} data-tone="cream" id="team" aria-labelledby="team-title">
      <div ref={stage} className={styles.stage}>
        <p className={styles.backdrop} aria-hidden="true" lang="en" dir="ltr">
          {backdrop}
        </p>

        <div className={styles.top}>
          <h2 id="team-title" className={styles.title}>
            {teamIntro.title}
          </h2>
          <a href="#work" className={styles.skip}>
            {teamIntro.skip}
          </a>
        </div>

        <ol
          className={styles.track}
          style={{ "--index": current } as CSSProperties}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          {team.map((member, i) => {
            const active = inView && i === current;
            return (
              <li key={member.id} className={`${styles.card} navy`} data-active={i === current}>
                <h3 className={styles.name}>
                  <Typed text={member.name} active={active} speed={45} delay={250} />
                </h3>
                <p className={styles.bio}>
                  <Typed text={member.bio} active={active} speed={10} delay={900} />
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
              </li>
            );
          })}
        </ol>

        <div className={styles.controls}>
          <button type="button" aria-label="عضو قبلی" onClick={() => move(-1)}>
            <Chevron />
          </button>
          <p aria-live={running ? "off" : "polite"}>
            {persian.format(current + 1)} از {persian.format(team.length)}
          </p>
          <button type="button" aria-label="عضو بعدی" onClick={() => move(1)}>
            <Chevron next />
          </button>
        </div>
      </div>
    </section>
  );
}

/** In RTL "next" points left. */
function Chevron({ next = false }: { next?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={next ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
