"use client";

import { useRef, useState, type CSSProperties, type ElementType } from "react";
import { Rise } from "@/components/Rise/Rise";
import { hash } from "@/lib/math";
import styles from "./RollTitle.module.css";

const JOINER = "‍";
const NON_JOINER = "‌";
/** Persian letters that never connect to the letter after them. */
const ENDS_JOIN = new Set("اآأإدذرزژوؤء");
const isLetter = (ch: string | undefined) => !!ch && /\p{Script=Arabic}/u.test(ch);

/** Letters that roll past before the real one lands. All of them connect on both sides. */
const PASSING = [..."بتنمکهیسفق"];
/** How many roll past. Keep in step with --passing in the CSS. */
const PASSING_COUNT = 4;

/**
 * Splits a word into reels: the letter, the ones rolling past, and the letter again. A lone
 * Persian letter would fall back to its separate shape, so an invisible joiner is added on
 * every side that connects to a neighbour.
 */
function splitReels(word: string, seed: number) {
  const chars = [...word];
  return chars.flatMap((ch, i) => {
    if (ch === NON_JOINER) return [];
    const before = chars[i - 1];
    const after = chars[i + 1];
    const joinsBefore = isLetter(ch) && ch !== "ء" && isLetter(before) && !ENDS_JOIN.has(before);
    const joinsAfter = isLetter(ch) && !ENDS_JOIN.has(ch) && isLetter(after) && after !== "ء";
    const join = (letter: string) => (joinsBefore ? JOINER : "") + letter + (joinsAfter ? JOINER : "");
    const passing = Array.from(
      { length: PASSING_COUNT },
      (_, n) => PASSING[Math.floor(hash(seed + i, n + 1) * PASSING.length)],
    );
    return [[ch, ...passing, ch].map(join)];
  });
}

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
  id?: string;
};

/**
 * A large title in the pixel face. It rises in like other texts; hovering (or tapping) the
 * words rolls each letter like a slot-machine reel.
 */
export function RollTitle({ children: text, as: Tag = "h2", className, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  /** Times rolled. Used as a key: it remounts the letters, which restarts their animation. */
  const [run, setRun] = useState(0);
  let index = 0;

  const replay = () => {
    const rolling = ref.current!
      .getAnimations({ subtree: true })
      .some((animation) => animation.playState === "running");
    if (!rolling) setRun((n) => n + 1);
  };

  return (
    <Tag ref={ref} id={id} className={`${className ?? ""} ${styles.title}`} data-roll={run > 0}>
      <span className="sr-only">{text}</span>
      <Rise>
        <span aria-hidden="true" className={styles.words} onPointerEnter={replay}>
          <span key={run}>
            {text.split(" ").map((word, w) => (
              <span key={w}>
                {w > 0 && " "}
                <span className={styles.word}>
                  {splitReels(word, w * 31).map((reel, i) => (
                    <span key={i} className={styles.letter} style={{ "--i": index++ } as CSSProperties}>
                      {/* Invisible: gives the window the width of the real letter. */}
                      <span className={styles.sizer}>{reel[0]}</span>
                      <span className={styles.reel}>
                        {reel.map((letter, n) => (
                          <span key={n}>{letter}</span>
                        ))}
                      </span>
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        </span>
      </Rise>
    </Tag>
  );
}
