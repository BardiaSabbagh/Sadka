import { Sculpture } from "@/components/Sculpture/Sculpture";
import { Title } from "@/components/Title/Title";
import { Tree } from "@/components/Tree/Tree";
import { navigation, site } from "@/content/site";
import { Channels } from "./Channels";
import styles from "./Contact.module.css";

const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" });

/** Contact section and site footer in one. Its scattered slabs turn into the logo on the way down. */
export function Contact() {
  return (
    <footer className={`${styles.footer} navy`} data-tone="navy" id="contact">
      <Tree from="title" ends />
      <div className={styles.track} data-track>
        <i className={styles.through} data-lane="out" />
        <div className={styles.stage}>
          <Sculpture className={styles.logo} shape="logotype" slabs={20} depth={0.24} on="navy" assemble />
          <Title id="contact-title" drop={0.13} script="ارتباط" heavy={"با\u00a0ما"} shift={0.9} line={false} />
        </div>
      </div>
      <div className={styles.below}>
        <i className={styles.edge} data-lane />
        <p className={styles.lead} data-branch>به هرکدام پیام بدهی، به گوش هر چهار نفر می‌رسد.</p>
        <Channels />
        <div className={`${styles.bottom} small`}>
          <p>
            {site.nameFa}، {year.format(new Date())}
          </p>
          <nav aria-label="پایین صفحه">
            {navigation.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
