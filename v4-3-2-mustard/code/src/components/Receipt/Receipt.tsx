import { Tree } from "@/components/Tree/Tree";
import { receipt } from "@/content/receipt";
import styles from "./Receipt.module.css";

/** Two branches: the paper hangs on one, and the money it saves grows on the other. */
export function Receipt() {
  return (
    <section className={`${styles.section} cream`} data-tone="cream" aria-labelledby="receipt-title">
      <Tree />
      <div className={styles.receipt}>
        <div className={styles.paper} data-branch>
          <h2 id="receipt-title" className={styles.heading} data-bud>
            {receipt.heading}
          </h2>
          <ul>
            {receipt.items.map((item) => (
              <li key={item.label} className={styles.item}>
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
          <div className={styles.footer}>
            <p>{receipt.footer}</p>
            <div className={styles.barcode} aria-hidden="true" />
          </div>
        </div>

        <div className={`${styles.money} leaf`} data-branch>
          <p className={styles.counter} data-bud>
            {receipt.counterLabel}
          </p>
          <div className={styles.signs} dir="ltr" aria-hidden="true">
            {receipt.items.map((item) => (
              <p key={item.label}>{"$".repeat(item.cost)}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
