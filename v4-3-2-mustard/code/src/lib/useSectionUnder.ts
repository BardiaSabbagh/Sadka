"use client";

import { useEffect, useState } from "react";
import { navigation } from "@/content/site";

/**
 * What the menu is lying over: the tone of the section or card really visible there (sections can
 * be stacked or waiting beside the screen), and the menu item the visitor is in.
 */
export function useSectionUnder() {
  const [tone, setTone] = useState("cream");
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let raf = 0;
    /** Sections may glide on for a moment after the scrolling stops, so it looks a little longer. */
    let until = 0;
    let last = -Infinity;
    const read = () => {
      const now = performance.now();
      raf = now < until ? requestAnimationFrame(read) : 0;
      // Finding out what is visible takes time, so not on every frame, but always on the last one.
      if (raf && now - last < 80) return;
      last = now;
      for (const el of document.elementsFromPoint(window.innerWidth / 2, 34)) {
        if (el.closest("[data-wide]")) continue; // the menu itself
        const place = el.closest<HTMLElement>(".navy, .cream, [data-tone]");
        if (!place) continue;
        setTone(place.dataset.tone ?? (place.classList.contains("navy") ? "navy" : "cream"));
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
