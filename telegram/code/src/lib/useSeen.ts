"use client";

import { useEffect, useState, type RefObject } from "react";

/** Becomes true, and stays true, once the element has scrolled into view. */
export function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref]);

  return seen;
}
