import type { IconName } from "@/lib/pixels/icons";

/** Slides shown on the laptop screen, in scroll order. */
export type Slide = {
  id: string;
  /** Drawn in pixels, so keep it to two or three short words. */
  title: string;
  icon: IconName;
  body: string;
  points?: string[];
  /** Ordered steps are numbered, plain points are not. */
  ordered?: boolean;};

export const servicesIntro = {
  title: "خلاصه‌ی خدمات",
  outro: "حالا آدم‌های پشت صفحه",
};

export const slides: Slide[] = [
  {
    id: "web",
    title: "طراحی سایت",
    icon: "browser",
    body: "سایتی که بازدیدکننده نشانی‌اش را برای بقیه می‌فرستد. از طرح اولیه تا روزی که بالا می‌آید.",
    points: ["سایت شرکتی و فروشگاهی", "لندینگ کمپین", "بازطراحی سایت قدیمی"],
  },
  {
    id: "edit",
    title: "ادیت ویدیو",
    icon: "play",
    body: "سه ثانیه‌ی اول را می‌بریم، بقیه‌اش خودش دیده می‌شود.",
    points: ["ریلز و ویدیوی کوتاه", "تیزر تبلیغاتی", "اصلاح رنگ و صدا"],
  },
  {
    id: "admin",
    title: "ادمینی پیج",
    icon: "chat",
    body: "پیجت زنده می‌ماند، حتی وقتی خودت خوابی. برنامه، محتوا و جواب دایرکت با ما.",
    points: ["تقویم محتوایی", "پاسخ به پیام و کامنت", "گزارش ماهانه"],
  },
  {
    id: "support",
    title: "پشتیبانی",
    icon: "code",
    body: "بعد از تحویل غیب نمی‌شویم. سایتت به‌روز، سریع و سرپا می‌ماند.",
    points: ["به‌روزرسانی و رفع اشکال", "بهبود سرعت", "اضافه کردن امکانات تازه"],
  },
  {
    id: "steps",
    title: "مراحل کار",
    icon: "stairs",
    body: "چهار قدم، بدون مرحله‌ی پنهان.",
    points: ["می‌شنویم چه می‌خواهی", "طرح را نشانت می‌دهیم", "می‌سازیم و با هم اصلاح می‌کنیم", "تحویل می‌دهیم و کنارت می‌مانیم"],
    ordered: true,
  },];
