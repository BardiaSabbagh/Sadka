"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/math";
import styles from "./Typed.module.css";

type Props = {
  text: string;
  /** Typing starts the first time this becomes true and the result stays. */
  active: boolean;
  /** Milliseconds per character. */
  speed: number;
  delay?: number;
};

/**
 * Types text out behind a caret. The full text is always in the DOM (transparent), so it
 * reserves its space and screen readers get it in one piece.
 */
export function Typed({ text, active, speed, delay = 0 }: Props) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (active) setStarted(true);
  }, [active]);

  useEffect(() => {
    if (!started) return;
    if (prefersReducedMotion()) {
      setCount(text.length);
      return;
    }
    let timer = 0;
    let n = 0;
    const type = () => {
      n += 1;
      setCount(n);
      // A human pauses after punctuation and is never perfectly even.
      const pause = /[.،؛]/.test(text[n - 1]) ? 9 : 0.6 + Math.random() * 0.9;
      if (n < text.length) timer = window.setTimeout(type, speed * pause);
    };
    timer = window.setTimeout(type, delay);
    return () => window.clearTimeout(timer);
  }, [started, text, speed, delay]);

  const typing = count > 0 && count < text.length;
  return (
    <span className={styles.root}>
      <span className={styles.full}>{text}</span>
      <span className={styles.typed} aria-hidden="true">
        {text.slice(0, count)}
        {typing && <span className={styles.caret} />}
      </span>
    </span>
  );
}
