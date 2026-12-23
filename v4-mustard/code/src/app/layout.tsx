import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/handjet";
import "@/styles/tokens.css";
import "@/styles/globals.css";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `${site.nameFa} | ${site.nameEn}`,
  description: site.description,
  // The site sets its own colours. Without this the Dark Reader extension rewrites our colours
  // before React loads, which changes the design and triggers a hydration warning.
  other: { "darkreader-lock": "true" },
};

export const viewport: Viewport = {
  themeColor: "#ece1c2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
