/**
 * Showcase entries. All six are PLACEHOLDER concepts for the demo: they are not real client
 * work and are labelled "طرح مفهومی" on the page. Replace them before going live.
 */
export type Project = {
  id: string;
  titleFa: string;
  titleEn: string;
  kind: string;
  /** Artwork in /public/work. */
  image: string;
  alt: string;
  /** Optional short line printed over the artwork, with its text colour. */
  cover?: { line: string; lang: "fa" | "en"; ink: string };
};

export const workIntro = {
  title: "نمونه کارها",
  body: "نمونه‌هایی از برتری ما",
};

export const projects: Project[] = [
  {
    id: "nike",
    titleFa: "نایکی",
    titleEn: "Nike",
    kind: "طرح مفهومی، لندینگ محصول",
    image: "/work/nike.svg",
    alt: "تصویرسازی یک کفش ورزشی کرم‌رنگ روی زمینه‌ی نارنجی",
    cover: { line: "Run it back.", lang: "en", ink: "#1a0703" },
  },
  {
    id: "tehroon",
    titleFa: "کافه تهرون",
    titleEn: "Cafe Tehroon",
    kind: "طرح مفهومی، سایت و منوی آنلاین",
    image: "/work/tehroon.svg",
    alt: "تصویرسازی استکان چای جلوی برج آزادی در شب",
    cover: { line: "یک چای، وسط تهرون", lang: "fa", ink: "#f7e6bd" },
  },
  // Photos below: CC0 (free for any use), from Wikimedia Commons.
  {
    // Janko Ferlič, "Paris - A bookshop with filled bookshelves…"
    id: "bookshop",
    titleFa: "کتاب‌فروشی",
    titleEn: "Bookshop",
    kind: "طرح مفهومی، فروشگاه آنلاین کتاب",
    image: "/work/bookshop.jpg",
    alt: "قفسه‌های پر از کتاب زیر نور چراغ‌های آویزان",
  },
  {
    // Quentin Lagache, "Burgers and Fries (Unsplash)"
    id: "burger",
    titleFa: "رستوران",
    titleEn: "Restaurant",
    kind: "طرح مفهومی، منو و سفارش آنلاین",
    image: "/work/burger.jpg",
    alt: "همبرگر در بشقاب سفید روی میز چوبی رستوران",
  },
  {
    // Arvydas Venckus, "Facade Saint Gallen building (Unsplash)"
    id: "facade",
    titleFa: "دفتر معماری",
    titleEn: "Architecture studio",
    kind: "طرح مفهومی، سایت شرکتی",
    image: "/work/facade.jpg",
    alt: "نمای یک ساختمان مدرن از پایین",
  },
  {
    // Kari Shea, "Sofa Side Table Kentwood (Unsplash)"
    id: "furniture",
    titleFa: "مبلمان خانه",
    titleEn: "Furniture",
    kind: "طرح مفهومی، فروشگاه و تیزر محصول",
    image: "/work/furniture.jpg",
    alt: "مبل خاکستری کنار میز گرد کوچک با گلدان",
  },
];
