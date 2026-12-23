"use client";

import { useEffect, useState } from "react";
import { navigation } from "@/content/site";

/**
 * What the menu is lying over: the tone of the section really visible there (sections can be
 * stacked or waiting beside the screen), and the menu item the visitor is in.
 */
export function useSectionUnder() {
  const [tone, setTone] = useState("cream");
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let raf = 0;
    /** Sections may glide on for a moment after the scrolling stops, so it looks a little longer. */
    let until = 0;
    const read = () => {
      raf = performance.now() < until ? requestAnimationFrame(read) : 0;
      for (const el of document.elementsFromPoint(window.innerWidth / 2, 34)) {
        const section = el.closest<HTMLElement>("[data-tone]");
        if (!section) continue;
        setTone(section.dataset.tone!);
        break;
      }
      const passed = navigation.filter((item) => {
        const place = document.getElementById(item.href.slice(1));
        return place && place.getBoundingClientRect().top < window.innerHeight * 0.4;
      });
      setCurrent(passed.at(-1)?.href ?? null);
    };
    const onScroll = () => {
      until = performance.now() + 1000;
      raf ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { tone, current };
}
