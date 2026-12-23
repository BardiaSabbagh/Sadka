"use client";

import { useEffect, useRef, useState, type ElementType } from "react";
import { clamp, prefersReducedMotion } from "@/lib/math";
import { useSeen } from "@/lib/useSeen";
import styles from "./Typed.module.css";

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /**
   * Typing starts the first time this becomes true, and the result stays.
   * Leave it out to start when the text scrolls into view.
   */
  active?: boolean;
  /** Milliseconds per character. By default long texts type faster than short ones. */
  speed?: number;
  delay?: number;
};

/**
 * Types text out behind a caret. The part still to come is in place but transparent, so lines
 * never jump and screen readers get the whole text.
 */
export function Typed({ children: text, as: Tag = "span", className, id, active, speed, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const pace = speed ?? clamp(1800 / text.length, 8, 45);

  useEffect(() => {
    if (active ?? seen) setStarted(true);
  }, [active, seen]);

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
      if (n < text.length) timer = window.setTimeout(type, pace * pause);
    };
    timer = window.setTimeout(type, delay);
    return () => window.clearTimeout(timer);
  }, [started, text, pace, delay]);

  const typing = count > 0 && count < text.length;
  return (
    <Tag ref={ref} id={id} className={className}>
      {text.slice(0, count)}
      {typing && <span className={styles.caret} aria-hidden="true" />}
      {count < text.length && <span className={styles.rest}>{text.slice(count)}</span>}
    </Tag>
  );
}
