"use client";

import { useEffect, useState, type RefObject } from "react";

/** True from the moment the element has scrolled well into view. Starts the text that rises (Rise). */
export function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref]);

  return seen;
}
