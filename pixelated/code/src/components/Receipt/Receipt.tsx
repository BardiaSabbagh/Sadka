"use client";

import { useRef } from "react";
import { RollTitle } from "@/components/RollTitle/RollTitle";
import { receipt } from "@/content/receipt";
import { range } from "@/lib/math";
import { useScrollScene } from "@/lib/useScrollScene";
import styles from "./Receipt.module.css";

const total = receipt.items.reduce((sum, item) => sum + item.cost, 0);

/** The paper prints line by line as you scroll; each printed $ joins the counter on the left. */
export function Receipt() {
  const wrapper = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const shown = useRef(-1);

  useScrollScene(wrapper, ({ progress }) => {
    const paperEl = paper.current!;
    const full = paperEl.offsetHeight;
    const start = 110;
    const printed = start + (full - start) * range(progress, 0, 0.9);

    paperEl.style.clipPath = `inset(0 0 ${(full - printed).toFixed(1)}px 0)`;
    edge.current!.style.transform = `translateY(${printed.toFixed(1)}px)`;
    // Once the paper outgrows its window, feed it upwards to keep the newest line in view.
    const overflow = Math.max(0, printed + 24 - windowRef.current!.clientHeight);
    feed.current!.style.transform = `translateY(${-overflow.toFixed(1)}px)`;

    let count = 0;
    paperEl.querySelectorAll<HTMLElement>("[data-cost]").forEach((row) => {
      const part = range(printed, row.offsetTop, row.offsetTop + row.offsetHeight);
      count += Math.floor(part * Number(row.dataset.cost) + 0.001);
    });
    if (count === shown.current) return;
    shown.current = count;
    [...counter.current!.children].forEach((sign, i) => {
      (sign as HTMLElement).dataset.on = String(i < count);
    });
  });

  return (
    <section ref={wrapper} className={styles.wrapper} aria-labelledby="receipt-title">
      <div className={styles.stage}>
        <div ref={windowRef} className={styles.window}>
          <div ref={feed} className={styles.feed}>
            <div ref={paper} className={styles.paper}>
              <h3 id="receipt-title" className={styles.heading}>
                {receipt.heading}
              </h3>
              <ul>
                {receipt.items.map((item) => (
                  <li key={item.label} className={styles.row} data-cost={item.cost}>
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.note}</small>
                    </span>
                    <span className={styles.cost} dir="ltr">
                      {"$".repeat(item.cost)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={styles.total}>
                <span>{receipt.totalLabel}</span>
                <span>{receipt.totalValue}</span>
              </p>
              <p className={styles.footer}>{receipt.footer}</p>
              <div className={styles.barcode} aria-hidden="true" />
            </div>
            <div ref={edge} className={styles.edge} aria-hidden="true" />
          </div>
        </div>
        <div className={styles.tally}>
          <RollTitle as="p">{receipt.counterLabel}</RollTitle>
          <div ref={counter} className={styles.signs} dir="ltr" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} data-on="false">
                $
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
