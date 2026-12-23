"use client";

import { useEffect, useRef, useState } from "react";
import { useSectionUnder } from "./useSectionUnder";

/**
 * Behaviour of the floating menu. It is always on screen. It is wide at the top of the page, while
 * scrolling up and under the mouse, and shrinks to just the logo while scrolling down. Tapping the
 * logo opens it, which is the only way on small screens; once it is wide the logo leads to the top.
 */
export function useIsland() {
  const { tone, current } = useSectionUnder();
  const [wide, setWide] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const island = useRef<HTMLElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // While the page moves by itself (lib/useTakeover.ts) the menu stays as it is.
      if (document.documentElement.dataset.hold) {
        last = y;
        return;
      }
      if (Math.abs(y - last) < 8) return;
      setWide(y < 80 || y < last);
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
      logo.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!island.current!.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const expanded = wide || hovered || open;

  return {
    /** The island takes the opposite tone of the section below it, so it always stands out. */
    tone: tone === "navy" ? "cream" : "navy",
    current,
    close: () => setOpen(false),
    islandProps: {
      ref: island,
      "data-open": open,
      "data-wide": expanded,
      onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHovered(true),
      onPointerLeave: () => setHovered(false),
    },
    logoProps: {
      ref: logo,
      "aria-expanded": open,
      "aria-controls": "site-nav",
      onClick: (e: React.MouseEvent) => {
        const small = window.matchMedia("(max-width: 860px)").matches;
        if (expanded && !small) return; // a plain link to the top
        e.preventDefault();
        setOpen((v) => !v);
      },
    },
  };
}
