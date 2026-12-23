import type { ReactNode } from "react";
import { navigation, site } from "@/content/site";
import { Channels } from "./Channels";
import styles from "./Contact.module.css";

const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" });

/** Contact section and site footer in one. `entrance` is the PixelSeam that leads into it. */
export function Contact({ entrance }: { entrance?: ReactNode }) {
  return (
    <footer className={`${styles.footer} navy`} data-tone="navy">
      {entrance}
      <div className={styles.main}>
        <h2 className="title">ارتباط با ما</h2>
        <p className={styles.lead}>به هرکدام پیام بدهی، به گوش هر چهار نفر می‌رسد.</p>
        <Channels />
      </div>

      <div className={styles.bottom}>
        <nav aria-label="پایین صفحه">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <p>
          {site.nameFa}، {year.format(new Date())}
        </p>
      </div>
    </footer>
  );
}
