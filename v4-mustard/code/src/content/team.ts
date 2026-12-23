import type { EmblemName } from "@/lib/emblems";

export type Member = {
  id: string;
  name: string;
  roleFa: string;
  roleEn: string;
  bio: string;
  emblem: EmblemName;
  telegram: string;
};

export const teamIntro = {
  title: "تیم سدکا",
  skip: "رد شو، نمونه کارها را ببینم",
};

/** Shown in this order, one per scroll step. */
export const team: Member[] = [
  {
    id: "amirsam",
    name: "امیرسام ولی‌زاده",
    roleFa: "رئیس",
    roleEn: "The Boss",
    bio: "وقتی وارد اتاق می‌شود، ددلاین‌ها خودشان را جمع‌وجور می‌کنند. جایی که بقیه مشکل می‌بینند، او از قبل سه راه‌حل و یک نقشه‌ی فتح بازار دارد. شطرنج بازی نمی‌کند، چون حریفی نمانده.",
    emblem: "crown",
    telegram: "amir_mmdhs",
  },
  {
    id: "bardia",
    name: "بردیا صباغ صدیق",
    roleFa: "توسعه‌دهنده‌ی فرانت‌اند",
    roleEn: "Front-end Developer",
    bio: "پیکسل‌ها قبل از جابه‌جا شدن از او اجازه می‌گیرند. طرحی که بقیه می‌گویند «نمی‌شود»، او تا قبل از سرد شدن چایش تحویل می‌دهد. مرورگرها برایش احترام نظامی می‌گذارند.",
    emblem: "gem",
    telegram: "bardia_wasnotfound",
  },
  {
    id: "aydin",
    name: "آیدین کاوه",
    roleFa: "توسعه‌دهنده‌ی فرانت‌اند",
    roleEn: "Front-end Developer",
    bio: "انیمیشن‌هایش آن‌قدر روان‌اند که آب از رویشان یادداشت برمی‌دارد. یک نگاه به صفحه می‌اندازد و باگ‌ها داوطلبانه استعفا می‌دهند. سلیقه‌اش را باید در موزه نگه داشت.",
    emblem: "cursor",
    telegram: "Aydinkaveh",
  },
  {
    id: "erfan",
    name: "عرفان داوری",
    roleFa: "توسعه‌دهنده‌ی فول‌استک",
    roleEn: "Full-stack Developer",
    bio: "فرانت، بک، دیتابیس، سرور؛ بقیه به این می‌گویند یک دپارتمان، ما می‌گوییم عرفان. کدش بار اول اجرا می‌شود و سرورها از خجالتش پایین نمی‌آیند. اگر اینترنت قطع شود، اول به او زنگ می‌زنند.",
    emblem: "bolt",
    telegram: "Erfan_Davari",
  },
];
