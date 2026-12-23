"use client";

import { useRef } from "react";
import { Rise } from "@/components/Rise/Rise";
import { services, servicesIntro, type Service } from "@/content/services";
import { useSeen } from "@/lib/useSeen";
import styles from "./Services.module.css";

const persian = new Intl.NumberFormat("fa-IR");

export function Services() {
  return (
    <section className={`${styles.section} navy`} data-tone="navy" id="services" aria-labelledby="services-title">
      <h2 id="services-title" className="title">
        {servicesIntro.title}
      </h2>
      <div className={styles.list}>
        {services.map((service) => (
          <ServiceBlock key={service.id} service={service} />
        ))}
      </div>
      <a href="#team" className={styles.outro}>
        {servicesIntro.outro}
      </a>
    </section>
  );
}

/** When scrolled into view every line rises from behind its own invisible curtain, top to bottom. */
function ServiceBlock({ service }: { service: Service }) {
  const block = useRef<HTMLElement>(null);
  const seen = useSeen(block);
  const List = service.ordered ? "ol" : "ul";

  return (
    <article ref={block} className={styles.block}>
      <h3 className={styles.name}>
        <Rise active={seen} order={0}>{service.title}</Rise>
      </h3>
      <p className={styles.body}>
        <Rise active={seen} order={1}>{service.body}</Rise>
      </p>
      {service.points && (
        <List className={styles.points}>
          {service.points.map((point, i) => (
            <li key={point}>
              <Rise active={seen} order={i + 2}>
                {service.ordered && <b>{persian.format(i + 1)}. </b>}
                {point}
              </Rise>
            </li>
          ))}
        </List>
      )}
    </article>
  );
}
