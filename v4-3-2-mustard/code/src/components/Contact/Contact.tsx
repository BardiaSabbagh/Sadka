import type { ReactNode } from "react";
import { Tree } from "@/components/Tree/Tree";
import { navigation, site } from "@/content/site";
import { Channels } from "./Channels";
import styles from "./Contact.module.css";

const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" });

/**
 * Contact section and site footer in one. The line ends here, in the letters of the name.
 * `entrance` is the PixelSeam that leads into it. Its link (#contact) is in SidePass.
 */
export function Contact({ entrance }: { entrance?: ReactNode }) {
  return (
    <footer className={`${styles.footer} navy`} data-tone="navy">
      {entrance}
      <Tree wear={3} />
      <div className="knot bloom" data-loop>
        <h2 className="title" data-bud>
          ارتباط با ما
        </h2>
        <p className={styles.lead}>به هرکدام پیام بدهی، به گوش هر چهار نفر می‌رسد.</p>
      </div>

      <Channels />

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
