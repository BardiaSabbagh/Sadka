/** Company-wide facts: name, slogan, navigation and contact channels. */

export const site = {
  nameFa: "سدکا",
  nameEn: "SADKA",
  slogan: ["BREAK", "THE", "ORDINARY."],
  description:
    "سدکا یک تیم چهارنفره برای طراحی سایت، ادیت ویدیو و ادمینی شبکه‌های اجتماعی است.",
  scrollHintFa: "اسکرول کن و شیرجه بزن",
  scrollHintEn: "Scroll to dive in",
  credit: "Made by Bardia Sabbagh",
};

/** Section ids double as deep links (/#team). Keep them in sync with the section components. */
export const navigation = [
  { href: "#advantage", label: "مزیت رقابتی" },
  { href: "#services", label: "خدمات" },
  { href: "#team", label: "تیم" },
  { href: "#work", label: "نمونه کارها" },
  { href: "#process", label: "فرایند همکاری" },
  { href: "#contact", label: "ارتباط با ما" },
];

export const contact = {
  email: "sabbagh.bardia@gmail.com",
  /** Bale ID is not decided yet. Put the full link here and the Bale row appears by itself. */
  baleUrl: null as string | null,
};
