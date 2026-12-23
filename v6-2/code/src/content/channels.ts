import { team } from "./team";

/**
 * The five ways to reach us, behind the letters of SADKA at the end of the page. Pointing at or
 * tapping one shows its `links`. An empty list means not decided yet and shows "به‌زودی".
 * Examples to fill in (`text` is what visitors read):
 *   whatsapp  { text: "0912 345 6789", href: "https://wa.me/989123456789" }
 *   bale      { text: "@your_id", href: "https://ble.ir/your_id" }
 *   phone     { text: "0912 345 6789", href: "tel:+989123456789" }
 */
export type ChannelId = "telegram" | "whatsapp" | "gmail" | "bale" | "phone";

export type Channel = {
  id: ChannelId;
  letter: string;
  name: string;
  links: { person?: string; text: string; href: string }[];
};

export const channels: Channel[] = [
  {
    id: "telegram",
    letter: "S",
    name: "تلگرام",
    links: team.map((member) => ({
      person: member.name,
      text: `@${member.telegram}`,
      href: `https://t.me/${member.telegram}`,
    })),
  },
  { id: "whatsapp", letter: "A", name: "واتساپ", links: [] },
  {
    id: "gmail",
    letter: "D",
    name: "جیمیل",
    links: [{ text: "sabbagh.bardia@gmail.com", href: "mailto:sabbagh.bardia@gmail.com" }],
  },
  { id: "bale", letter: "K", name: "بله", links: [] },
  { id: "phone", letter: "A", name: "تماس", links: [] },
];
