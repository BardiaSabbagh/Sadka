"use client";

import { useEffect, useState, type RefObject } from "react";

/** Which child of the list is at the middle of the screen. */
export function useActive(list: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const items = [...list.current!.children];
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (entry) setActive(items.indexOf(entry.target));
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [list]);

  return active;
}
