"use client";

import { useEffect, useRef, useState } from "react";
import { Logotype } from "@/components/Logotype";
import { navigation, site } from "@/content/site";
import styles from "./Header.module.css";

/** Open at the top of the page, hides while scrolling down, returns on scroll up. */
export function Header() {
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);
  /** The bar takes the colour of the section it is over. */
  const [tone, setTone] = useState("cream");
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const readTone = () => {
      const passed = [...document.querySelectorAll<HTMLElement>("[data-tone]")].filter(
        (section) => section.getBoundingClientRect().top <= 32,
      );
      setTone(passed.at(-1)?.dataset.tone ?? "cream");
    };
    readTone();
    const onScroll = () => {
      const y = window.scrollY;
      // While the page moves by itself (lib/useTakeover.ts) the menu stays as it is.
      if (document.documentElement.dataset.hold) {
        last = y;
        return;
      }
      if (Math.abs(y - last) < 8) return;
      readTone();
      setVisible(y < 80 || y < last);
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
    <header className={`${styles.header} ${tone}`} data-visible={visible || open}>
      <a href="#top" className={styles.brand} aria-label={`${site.nameFa}، بالای صفحه`}>
        <Logotype className={styles.logo} />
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
