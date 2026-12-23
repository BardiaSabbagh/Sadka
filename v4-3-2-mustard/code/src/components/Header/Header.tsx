"use client";

import type { CSSProperties } from "react";
import { Logotype } from "@/components/Logotype";
import { navigation, site } from "@/content/site";
import { useIsland } from "@/lib/useIsland";
import styles from "./Header.module.css";

const half = Math.ceil(navigation.length / 2);

/**
 * A floating island that never leaves the screen and touches none of its edges. The logo stays in
 * its middle and the links spread out of it to both sides; closed, there is only the logo.
 */
export function Header() {
  const { tone, current, close, islandProps, logoProps } = useIsland();

  /** `--far` counts places away from the logo, so each link starts its way from the middle. */
  const link = (item: (typeof navigation)[number], far: number) => (
    <a
      key={item.href}
      href={item.href}
      style={{ "--far": far } as CSSProperties}
      aria-current={item.href === current ? "location" : undefined}
      onClick={close}
    >
      {item.label}
    </a>
  );

  return (
    <header className={`${styles.island} ${tone}`} {...islandProps}>
      <a href="#top" className={styles.brand} aria-label={`${site.nameFa}، منو`} {...logoProps}>
        <Logotype className={styles.logo} />
      </a>
      <nav id="site-nav" className={styles.nav} aria-label="اصلی">
        <div className={styles.right}>
          {navigation.slice(0, half).map((item, i) => link(item, half - i))}
        </div>
        <div className={styles.left}>
          {navigation.slice(half).map((item, i) => link(item, i + 1))}
        </div>
      </nav>
    </header>
  );
}
