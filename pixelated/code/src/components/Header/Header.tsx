"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/LogoMark";
import { navigation, site } from "@/content/site";
import styles from "./Header.module.css";

/** Stays out of the hero, hides while scrolling down, returns on scroll up. */
export function Header() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      const pastHero = y > window.innerHeight * 1.9;
      setVisible(pastHero && y < last);
      if (y > last) setOpen(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={styles.header} data-visible={visible || open}>
      <a href="#top" className={styles.brand} aria-label={`${site.nameFa}، بالای صفحه`}>
        <LogoMark className={styles.mark} />
        <span>{site.nameFa}</span>
      </a>
      <button
        ref={toggle}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "بستن" : "منو"}
      </button>
      <nav id="site-nav" className={styles.nav} data-open={open} aria-label="اصلی">
        {navigation.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
