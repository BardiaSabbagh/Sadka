import { RollTitle } from "@/components/RollTitle/RollTitle";
import { Rise } from "@/components/Rise/Rise";
import { advantage } from "@/content/advantage";
import styles from "./Advantages.module.css";

/** The six advantages, continuing the crimson panel that the hero opens. */
export function Advantages() {
  return (
    <section className={styles.section} aria-labelledby="advantages-title">
      <RollTitle as="h3" id="advantages-title" className={styles.title}>
        {advantage.listTitle}
      </RollTitle>
      <dl className={styles.list}>
        {advantage.items.map((item) => (
          <div key={item.title} className={styles.item}>
            <Rise as="dt">
              {item.title}
            </Rise>
            <Rise as="dd" delay={120}>
              {item.text}
            </Rise>
          </div>
        ))}
      </dl>
    </section>
  );
}
