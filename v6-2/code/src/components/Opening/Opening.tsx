import styles from "./Opening.module.css";

/** A bar runs across the dark screen once, then the screen opens. CSS only; it never blocks input. */
export function Opening() {
  return (
    <div className={styles.opening} aria-hidden="true">
      <i />
      <i />
      <b />
    </div>
  );
}
