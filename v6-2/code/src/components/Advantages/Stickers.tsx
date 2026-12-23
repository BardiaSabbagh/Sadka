"use client";

import { useRef, type PointerEvent } from "react";
import { advantage } from "@/content/advantage";
import { useSeen } from "@/lib/useSeen";
import styles from "./Advantages.module.css";

/** Slapped on one after the other. Dragging is only play: everything can be read without it. */
export function Stickers() {
  const list = useRef<HTMLUListElement>(null);
  const seen = useSeen(list);
  const top = useRef(1);

  const grab = (e: PointerEvent<HTMLLIElement>) => {
    // A finger scrolls the page.
    if (e.pointerType === "touch" || e.button) return;
    const el = e.currentTarget;
    const { x = "0", y = "0" } = el.dataset;
    const fromX = e.clientX - Number(x);
    const fromY = e.clientY - Number(y);
    el.setPointerCapture(e.pointerId);
    el.style.zIndex = String(++top.current);
    el.dataset.held = "true";

    const move = (m: globalThis.PointerEvent) => {
      el.dataset.x = String(m.clientX - fromX);
      el.dataset.y = String(m.clientY - fromY);
      el.style.translate = `${el.dataset.x}px ${el.dataset.y}px`;
    };
    const drop = () => {
      delete el.dataset.held;
      el.removeEventListener("pointermove", move);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", drop, { once: true });
  };

  return (
    <div className={styles.table}>
    <i className={styles.lane} data-lane />
    <ul ref={list} className={styles.stickers} data-on={seen} aria-label={advantage.listTitle}>
      {advantage.items.map((item, i) => (
        <li key={item.title} data-drop={i < 3 ? "first" : "second"} onPointerDown={grab}>
          <div style={{ transitionDelay: seen ? `${i * 130}ms` : undefined }}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
    </div>
  );
}
