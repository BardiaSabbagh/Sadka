import type { CSSProperties } from "react";
import type { ChannelId } from "@/content/channels";
import { letters, logos } from "@/lib/signs";
import styles from "./Sign.module.css";

type Props = {
  letter: string;
  logo: ChannelId;
  /** Seconds between the arrival of the branch and the moment the curtain rises. */
  delay?: number;
};

/**
 * A letter that becomes a logo. When the branch it hangs on arrives, the letter rises out of sight and
 * the logo comes up from below, like the titles.
 * Put it inside something the tree reaches (data-branch or data-fan).
 */
export function Sign({ letter, logo, delay = 1.6 }: Props) {
  return (
    <svg
      className={styles.sign}
      style={{ "--delay": `${delay}s` } as CSSProperties}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path className={styles.letter} d={letters[letter].join("")} fillRule="evenodd" />
      <path className={styles.logo} d={logos[logo].join("")} fillRule="evenodd" />
    </svg>
  );
}
