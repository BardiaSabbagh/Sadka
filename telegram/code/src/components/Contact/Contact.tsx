import type { ReactNode } from "react";
import { Typed } from "@/components/Typed/Typed";
import { TextWall } from "@/components/TextWall/TextWall";
import { contact, navigation, site } from "@/content/site";
import { team } from "@/content/team";
import { Wordmark } from "./Wordmark";
import styles from "./Contact.module.css";

const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" });

/** Contact section and site footer in one. `entrance` is the PixelSeam that leads into it. */
export function Contact({ entrance }: { entrance?: ReactNode }) {
  return (
    <footer className={styles.footer}>
      <TextWall />
      {entrance}
      <div className={styles.main}>
        <div>
          <Typed as="h2" className={styles.title}>ارتباط با ما</Typed>
          <Typed as="p" className={styles.lead}>به هرکدام پیام بدهی، به گوش هر چهار نفر می‌رسد.</Typed>
          <a className={styles.email} href={`mailto:${contact.email}`} dir="ltr">
            {contact.email}
          </a>
          {contact.baleUrl && (
            <p>
              <a className={styles.bale} href={contact.baleUrl}>
                پیام در بله
              </a>
            </p>
          )}
        </div>

        <div>
          <Typed as="h3" className={styles.subtitle}>تلگرام</Typed>
          <ul className={styles.people}>
            {team.map((member) => (
              <li key={member.id}>
                <a href={`https://t.me/${member.telegram}`} target="_blank" rel="noreferrer">
                  <span>{member.name}</span>
                  <bdi dir="ltr">@{member.telegram}</bdi>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Wordmark />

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
