"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Sign } from "@/components/Sign/Sign";
import { channels, type ChannelId } from "@/content/channels";
import styles from "./Contact.module.css";

/**
 * The end of the line: the ways to reach us, one row each. The line turns the letters of SADKA in
 * front of them into their logos. The address itself only shows while the mouse is on its row,
 * or after a tap or Enter; one at a time.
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
    <ul ref={list} className={styles.channels}>
      {channels.map((channel, i) => {
        const isOpen = open === channel.id;
        const panel = `channel-${channel.id}`;
        return (
          <li
            key={channel.id}
            data-branch
            data-open={isOpen}
            // Not "enter": the row may scroll in under a mouse that is already there.
            onPointerMove={(e) => e.pointerType === "mouse" && !isOpen && setOpen(channel.id)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panel}
              // The mouse has opened it already.
              onClick={(e) =>
                setOpen((e.nativeEvent as PointerEvent).pointerType === "mouse" || !isOpen ? channel.id : null)
              }
            >
              <span data-bud>
                <Sign letter={channel.letter} logo={channel.id} delay={1 + i * 0.12} />
              </span>
              {channel.name}
            </button>
            <div id={panel} className={styles.panel}>
              {channel.links.map(({ person, text, href }) => (
                <a
                  key={href}
                  href={href}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
                >
                  {person && <span>{person}</span>}
                  {/* A long address breaks before its @. */}
                  <bdi dir="ltr">
                    {text.split(/(?=@)/).map((part) => (
                      <Fragment key={part}>
                        {part}
                        <wbr />
                      </Fragment>
                    ))}
                  </bdi>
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
