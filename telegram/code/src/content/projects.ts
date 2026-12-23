/**
 * Showcase entries. Both are PLACEHOLDER concepts for the demo: they are not real client
 * work and are labelled "طرح مفهومی" on the page. Replace them before going live.
 */
export type Project = {
  id: string;
  titleFa: string;
  titleEn: string;
  kind: string;
  /** Artwork in /public/work. Any same-origin image works; the mosaic is generated from it. */
  image: string;
  alt: string;
  /** Short line printed over the artwork. */
  coverLine: string;
  coverLang: "fa" | "en";
  /** Text colour of the cover line. */
  ink: string;
};

export const workIntro = {
  title: "نمونه کارها",
  body: "چراغ‌ها خاموش است. روی هر کار برو تا روشن شود.",
  bodyTouch: "چراغ‌ها خاموش است. روی هر کار بزن تا روشن شود.",
};

export const projects: Project[] = [
  {
    id: "nike",
    titleFa: "نایکی",
    titleEn: "Nike",
    kind: "طرح مفهومی، لندینگ محصول",
    image: "/work/nike.svg",
    alt: "تصویرسازی یک کفش ورزشی کرم‌رنگ روی زمینه‌ی نارنجی",
    coverLine: "Run it back.",
    coverLang: "en",
    ink: "#1a0703",
  },
  {
    id: "tehroon",
    titleFa: "کافه تهرون",
    titleEn: "Cafe Tehroon",
    kind: "طرح مفهومی، سایت و منوی آنلاین",
    image: "/work/tehroon.svg",
    alt: "تصویرسازی استکان چای جلوی برج آزادی در شب",
    coverLine: "یک چای، وسط تهرون",
    coverLang: "fa",
    ink: "#f7e6bd",
  },
];
