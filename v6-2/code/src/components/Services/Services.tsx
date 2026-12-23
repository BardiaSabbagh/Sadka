"use client";

import { useRef, type CSSProperties } from "react";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { services } from "@/content/services";
import { useActive } from "@/lib/useActive";
import { useSeen } from "@/lib/useSeen";
import { Brackets } from "./Brackets";
import styles from "./Services.module.css";

const groups = services.filter((service) => !service.ordered);
const steps = services.find((service) => service.ordered)!;
const words = groups.map((service) => service.title);
const number = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 });

/** Four columns on one sheet of ruled lines, the steps of the work, and a way to the form. */
export function Services() {
  const sheet = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const seen = useSeen(sheet);
  const active = useActive(list);

  return (
    <section
      className={`${styles.section} navy`}
      data-tone="navy"
      id="services"
      aria-labelledby="services-title"
    >
      <Tree />
      <Title id="services-title" drop={0.22} script="خلاصه‌ی" heavy="خدمات" shift={1.15} />
      <div ref={sheet} className={styles.sheet} data-on={seen}>
        <i className={styles.lane} data-lane />
        {groups.map((service) => (
          <div key={service.id} className={styles.group} data-drop="groups">
            <h3 data-bud>{service.title}</h3>
            <p>{service.body}</p>
            <ul>
              {service.points!.map((point, i) => (
                <li key={point} style={{ "--i": i } as CSSProperties}>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {/* The sheet runs out: empty lines, farther and farther apart. */}
        <div className={styles.rest} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>

      <div className={styles.steps} data-loop>
        <h3 data-bud>{steps.title}</h3>
        <p>{steps.body}</p>
        <ol ref={list}>
          {steps.points!.map((step, i) => (
            <li key={step} data-hold data-active={i === active}>
              <span className="small">({number.format(i + 1)})</span> {step}
            </li>
          ))}
        </ol>
      </div>
      <Brackets words={words} />
    </section>
  );
}
