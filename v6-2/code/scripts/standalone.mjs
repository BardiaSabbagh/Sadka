/** Packs the whole site into one HTML file that opens with a double click: ../index.html */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { site } from "../src/content/site.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const target = fileURLToPath(new URL("../../index.html", import.meta.url));

const { outputFiles } = await build({
  stdin: {
    resolveDir: root,
    loader: "tsx",
    contents: `
      import "@fontsource-variable/vazirmatn";
      import "@fontsource-variable/bricolage-grotesque";
      import "@fontsource/gulzar";
      import "@/styles/tokens.css";
      import "@/styles/globals.css";
      import { createRoot } from "react-dom/client";
      import Home from "@/app/page";
      createRoot(document.getElementById("root")!).render(<Home />);
    `,
  },
  absWorkingDir: root,
  tsconfig: "tsconfig.json",
  outdir: "out",
  write: false,
  bundle: true,
  minify: true,
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "dataurl", ".woff": "dataurl" },
});

const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
let js = outputFiles.find((f) => f.path.endsWith(".js")).text;

const dataUrl = async (path) =>
  `data:image/${path.endsWith(".svg") ? "svg+xml" : "jpeg"};base64,${(await readFile(new URL(path, import.meta.url))).toString("base64")}`;

for (const path of new Set(js.match(/\/work\/[\w-]+\.(?:svg|jpg)/g))) {
  js = js.replaceAll(path, await dataUrl(`../public${path}`));
}

await writeFile(
  target,
  `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<meta name="theme-color" content="#001520"><meta name="darkreader-lock" content="true">` +
    `<meta name="description" content="${site.description}">` +
    `<title>${site.nameFa} | ${site.nameEn}</title>` +
    `<link rel="icon" href="${await dataUrl("../src/app/icon.svg")}">` +
    `<style>${css}</style></head>` +
    `<body><div id="root"></div><script>${js}</script></body></html>`,
);
console.log(`Wrote ${target}`);
