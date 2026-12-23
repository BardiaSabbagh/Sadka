import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { advantage } from "@/content/advantage";
import styles from "./Advantages.module.css";
import { Stickers } from "./Stickers";

/** The intro, then the six advantages as stickers that can be moved around with the mouse. */
export function Advantages() {
  return (
    <section
      className={`${styles.section} navy`}
      data-tone="navy"
      id="advantage"
      aria-labelledby="advantage-title"
    >
      <Tree />
      <div className={styles.head}>
        <Title id="advantage-title" drop={0.45} script="مزیت" heavy="رقابتی" />
        <i className={styles.middle} data-lane />
        <div className={styles.intro} data-branch>
          <h3 data-bud>{advantage.lead}</h3>
          <p>{advantage.body}</p>
        </div>
      </div>
      <Stickers />
    </section>
  );
}
