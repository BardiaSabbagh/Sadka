"use client";

import { useRef, type CSSProperties } from "react";
import { useSeen } from "@/lib/useSeen";
import styles from "./Title.module.css";

type Props = {
  id: string;
  /** The flowing part, written above the heavy part. */
  script: string;
  heavy: string;
  /** How far the heavy part is moved to the left, in its own letter size. */
  shift?: number;
  /**
   * How deep the script hangs and the heavy word reaches up, which differs per pair of words, in
   * the title's letter size. Raise it if the two touch after a change of words.
   */
  drop: number;
  small?: boolean;
  /** The line runs through both words, behind the letters. */
  line?: boolean;
};

/** A section title in two voices, one above the other without touching. */
export function Title({ id, script, heavy, shift = 0.9, drop, small = false, line = true }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useSeen(ref);
  return (
    <h2 ref={ref} id={id} className={styles.title} data-on={seen} data-small={small}>
      <span className={styles.script}>
        {script}
        {line && <i className={styles.lane} data-lane="in" />}
      </span>{" "}
      <span className={styles.heavy} style={{ marginInlineStart: `calc(${shift}em * var(--spread))`, "--drop": `${drop}em` } as CSSProperties}>
        <span>{heavy}</span>
        {line && <i className={styles.lane} data-lane="out" />}
      </span>
    </h2>
  );
}
