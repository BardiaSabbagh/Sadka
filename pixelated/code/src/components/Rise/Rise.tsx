"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useSeen } from "@/lib/useSeen";
import styles from "./Rise.module.css";

type Props = {
  /** A plain text rises line by line; anything else rises in one piece. */
  children: ReactNode;
  as?: ElementType;
  className?: string;
  id?: string;
  /** When to start. Leave it out to start on scrolling into view. Plays once. */
  active?: boolean;
  /** Milliseconds. */
  delay?: number;
};

/** Text comes up from behind an invisible edge while it fades in, one line after another. */
export function Rise({ children, as: Tag = "span", className, id, active, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const seen = useSeen(ref);
  const on = active ?? seen;

  useEffect(() => {
    const el = ref.current!;
    if (!on || el.dataset.on) return;
    // Lines depend on the screen width, so they are read from where the words ended up.
    let line = -1;
    let top = NaN;
    el.querySelectorAll<HTMLElement>("[data-piece]").forEach((piece) => {
      if (piece.offsetTop !== top) {
        top = piece.offsetTop;
        line += 1;
      }
      piece.style.setProperty("--line", String(line));
    });
    el.dataset.on = "true";
  }, [on]);

  const isText = typeof children === "string";
  const Piece = Tag === "div" ? "div" : "span";
  const pieces: ReactNode[] = isText ? children.split(" ") : [children];

  return (
    <Tag ref={ref} id={id} className={className} style={{ "--delay": `${delay}ms` } as CSSProperties}>
      {pieces.map((piece, i) => (
        <Piece key={i}>
          {i > 0 && " "}
          <Piece className={isText ? styles.word : styles.block} data-piece="">
            <Piece className={styles.inner}>{piece}</Piece>
          </Piece>
        </Piece>
      ))}
    </Tag>
  );
}
