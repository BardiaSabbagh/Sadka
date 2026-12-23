"use client";

import { useEffect, useRef, useState } from "react";
import { Sign } from "@/components/Sign/Sign";
import { channels, type ChannelId } from "@/content/channels";
import styles from "./Contact.module.css";

/**
 * The end of the line: its last five branches carry the letters of SADKA, and the line turns each of
 * them into the logo of one way to reach us. The address itself only shows while the mouse is on a letter, or after a tap or Enter.
 */
export function Channels() {
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<ChannelId | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !list.current!.contains(e.target as Node)) {
        setOpen(null);
      }
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  return (
    <ul
      ref={list}
      className={styles.channels}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
    >
      {channels.map((channel, i) => {
        const isOpen = open === channel.id;
        const panel = `channel-${channel.id}`;
        return (
          <li key={channel.id} data-open={isOpen} data-fan>
            <button
              type="button"
              data-bud
              aria-expanded={isOpen}
              aria-controls={panel}
              // Not "enter": the letter may scroll in under a mouse that is already there.
              onPointerMove={(e) => e.pointerType === "mouse" && !isOpen && setOpen(channel.id)}
              // The mouse has opened it already.
              onClick={(e) =>
                setOpen((e.nativeEvent as PointerEvent).pointerType === "mouse" || !isOpen ? channel.id : null)
              }
            >
              <span className={styles.letter}>
                <Sign letter={channel.letter} logo={channel.id} delay={1.9 + i * 0.18} />
              </span>
              <span className={styles.channel}>{channel.name}</span>
            </button>
            <div id={panel} className={styles.panel}>
              {channel.links.map(({ person, text, href }) => (
                <a
                  key={href}
                  href={href}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                >
                  {person && <span>{person}</span>}
                  <bdi dir="ltr">{text}</bdi>
                </a>
              ))}
              {!channel.links.length && <p>به‌زودی</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
