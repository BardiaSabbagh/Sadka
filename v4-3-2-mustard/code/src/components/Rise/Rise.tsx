import type { ReactNode } from "react";
import styles from "./Rise.module.css";

type Props = {
  /** The text rises when this becomes true. Without it, when the branch of a parent arrives (Tree). */
  active?: boolean;
  /** Place in the sequence: each step starts a little after the one before. */
  order: number;
  children: ReactNode;
};

/** Text that rises from behind an invisible curtain. */
export function Rise({ active, order, children }: Props) {
  return (
    <span className={styles.curtain} data-active={active}>
      <span style={{ transitionDelay: active === false ? "0ms" : `calc(var(--wait, 0ms) + ${order * 80}ms)` }}>{children}</span>
    </span>
  );
}
