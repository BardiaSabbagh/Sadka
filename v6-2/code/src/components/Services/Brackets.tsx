"use client";

import { useEffect, useRef, useState } from "react";
import { briefIntro, briefLabels } from "@/content/brief";
import { prefersReducedMotion } from "@/lib/math";
import { useSeen } from "@/lib/useSeen";
import styles from "./Services.module.css";

/** A long shallow arc rather than a typed bracket. */
const arc = (
  <svg viewBox="0 0 24 100">
    <path d="M2 2Q42 50 2 98" vectorEffect="non-scaling-stroke" />
  </svg>
);

/**
 * The way to the form. The words between the brackets take turns once when it comes into view, and
 * again when pointed at, and stop on what the link does.
 */
export function Brackets({ words }: { words: string[] }) {
  const link = useRef<HTMLAnchorElement>(null);
  const seen = useSeen(link);
  const all = [...words, briefLabels.submit];
  const last = all.length - 1;
  const [at, setAt] = useState(last);

  useEffect(() => {
    if (seen && !prefersReducedMotion()) setAt(0);
  }, [seen]);

  useEffect(() => {
    if (at === last) return;
    const timer = window.setTimeout(() => setAt(at + 1), 850);
    return () => window.clearTimeout(timer);
  }, [at, last]);

  return (
    <a
      ref={link}
      href="#process"
      data-loop
      className={styles.brackets}
      aria-label={briefLabels.submit}
      onPointerEnter={(e) => e.pointerType === "mouse" && at === last && setAt(0)}
    >
      <span className={styles.lead} data-bud>
        {briefIntro.lead}
      </span>
      <span className={styles.frame} aria-hidden="true">
        {arc}
        <span className={styles.words}>
          {all.map((word, i) => (
            <span key={word} data-state={i === at ? "in" : i < at ? "out" : "next"}>
              {word}
            </span>
          ))}
        </span>
        {arc}
      </span>
    </a>
  );
}
