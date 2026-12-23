"use client";

import { useRef, type CSSProperties } from "react";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { receipt } from "@/content/receipt";
import { useSeen } from "@/lib/useSeen";
import styles from "./Receipt.module.css";

const PER_LINE = 11;
const total = receipt.items.reduce((sum, item) => sum + item.cost, 0);

/** What you don't pay for: a ruled list, the money it leaves you, and the total inside two rings. */
export function Receipt() {
  const list = useRef<HTMLUListElement>(null);
  const sum = useRef<HTMLDivElement>(null);
  const listSeen = useSeen(list);
  const sumSeen = useSeen(sum);

  return (
    <section className={`${styles.section} cream`} data-tone="cream" aria-labelledby="receipt-title">
      <Tree />
      <Title id="receipt-title" drop={0.44} script="رسید هزینه‌های" heavy="نداشته" shift={1.5} small />
      <div className={styles.body}>
      <i className={styles.lane} data-lane />
      <ul ref={list} className={styles.list} data-on={listSeen}>
        {receipt.items.map((item, i) => (
          <li key={item.label} data-branch style={{ "--i": i } as CSSProperties}>
            <h3>{item.label}</h3>
            <p className="small">{item.note}</p>
            <span role="img" aria-label={`${item.cost.toLocaleString("fa-IR")} دلار`}>
              {"$".repeat(item.cost)}
            </span>
          </li>
        ))}
      </ul>

      <div ref={sum} className={styles.sum} data-on={sumSeen}>
        <div className={styles.saved} data-branch>
          <p data-bud>{receipt.counterLabel}</p>
          <p className={styles.money} aria-hidden="true">
            {Array.from({ length: Math.ceil(total / PER_LINE) }, (_, line) => (
              <span key={line} data-branch="twig">
                {Array.from({ length: Math.min(PER_LINE, total - line * PER_LINE) }, (_, i) => (
                  <i key={i} style={{ transitionDelay: `${(line * PER_LINE + i) * 35}ms` }}>
                    $
                  </i>
                ))}
              </span>
            ))}
          </p>
          <p className="small">{receipt.footer}</p>
        </div>
        <div className={styles.total} data-branch>
          <svg viewBox="0 0 600 300" aria-hidden="true">
            <ellipse cx="300" cy="140" rx="272" ry="82" pathLength="1" transform="rotate(-14 300 140)" />
            <ellipse cx="300" cy="162" rx="272" ry="82" pathLength="1" transform="rotate(-14 300 162)" />
            <path d="M92 38q4 24 28 28q-24 4-28 28q-4-24-28-28q24-4 28-28z" />
            <path d="M520 226q2 13 15 15q-13 2-15 15q-2-13-15-15q13-2 15-15z" />
          </svg>
          <p>
            {receipt.totalLabel} <strong>{receipt.totalValue}</strong>
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
