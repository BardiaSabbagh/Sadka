"use client";

import { useRef } from "react";
import { Logotype } from "@/components/Logotype";
import { briefLabels } from "@/content/brief";
import { navigation, site } from "@/content/site";
import { emblems } from "@/lib/emblems";
import { useSectionUnder } from "@/lib/useSectionUnder";
import styles from "./Header.module.css";

const signs = Object.values(emblems).map((emblem) => emblem.shape);

/**
 * The bar at the top, in the colours of the section under it and see-through over the first page.
 * The small sign beside the logo is another one in every section. Phones get a full-page menu.
 */
export function Header() {
  const { tone, current } = useSectionUnder();
  const menu = useRef<HTMLDialogElement>(null);
  const place = navigation.findIndex((item) => item.href === current) + 1;

  const links = (onClick?: () => void) =>
    navigation.map((item) => (
      <a
        key={item.href}
        href={item.href}
        aria-current={item.href === current ? "location" : undefined}
        onClick={onClick}
      >
        {item.label}
      </a>
    ));

  return (
    <header className={`${styles.bar} ${tone}`} data-clear={current === null}>
      <div className={styles.start}>
        <a href="#top" className={styles.brand} aria-label={`${site.nameFa}، بالای صفحه`}>
          <Logotype className={styles.logo} />
          <svg key={place} className={styles.sign} viewBox="0 0 24 24" aria-hidden="true">
            <path d={signs[place % signs.length]} />
          </svg>
        </a>
        <a href="#process" className={styles.action}>
          {briefLabels.submit}
        </a>
      </div>
      <nav className={styles.nav} aria-label="اصلی">
        {links()}
      </nav>

      <button
        type="button"
        className={styles.toggle}
        aria-haspopup="dialog"
        onClick={() => menu.current!.showModal()}
      >
        منو
      </button>
      <dialog ref={menu} className={`${styles.menu} cream`} aria-label="منو">
        <div className={styles.top}>
          <Logotype className={styles.logo} />
          <button type="button" className={styles.toggle} onClick={() => menu.current!.close()}>
            بستن
          </button>
        </div>
        <nav aria-label="منوی موبایل">{links(() => menu.current!.close())}</nav>
      </dialog>
    </header>
  );
}
