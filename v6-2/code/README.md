# Sadka

Version 6.2: Version 6 with the mustard line of Version 7. A look of its own, inspired by hobro.digital. Flowing letters above heavy ones, ruled
lists, stickers, and sculptures cut into slabs. No code, text or pictures were taken from that site.

Demo website for Sadka: one Persian (RTL) page whose sections take turns between navy and cream.
Built with Next.js (App Router), React and TypeScript. Styling is plain CSS Modules, and there is no animation library.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
npm run standalone # rebuilds ../index.html, the single-file version
```

## Where things are

```
src/
  app/          layout, page (section order) and tab icon
  content/      ALL text and data: start here for copy changes
  components/   one folder per section, each with its own CSS module
    Title/      section titles in two voices; Opening/ the bar that opens the page
    Tree/       the mustard line that runs through every section and gives each part a branch
    Sign/       a letter that the line turns into a logo
    Sculpture/  a shape cut into turning slabs; Glow/ the light behind the first page
  lib/          shapes (what the sculptures are cut from), the logo, form submission
  styles/       tokens.css (colours, fonts) and globals.css
public/work/    showcase artwork
```

| I want to change… | Edit |
| --- | --- |
| Any text | the matching file in `src/content/` |
| A colour or font | `src/styles/tokens.css` |
| The light on the first page | the shader in `src/components/Glow/Glow.tsx` |
| Contact details | `src/content/channels.ts` |
| A showcase project | `src/content/projects.ts` and an image in `public/work/` |
| A team member | `src/content/team.ts` (pictures: `src/lib/emblems.ts`) |
| Receipt lines | `src/content/receipt.ts`; `cost` is the number of $ signs |

## How the sculptures work

`lib/shapes.ts` draws a shape once and reads where each of its rows is filled. `Sculpture` makes every row a slab, turns
it around the upright axis and paints its visible sides on a 2D canvas, only while it is on screen.

Everything respects `prefers-reduced-motion`: pictures stand still and texts are simply there.

## How the line works

Every section starts with `<Tree />`, which draws its part of the line. An empty `data-lane` element, placed by the CSS of
the section, says where the line runs down; `data-branch`, `data-drop` and `data-loop` say what it reaches. The list is at
the top of `components/Tree/Tree.tsx`. `lib/tip.ts` holds how far the line has grown.

## Back end

There is none yet. Two files are ready to be connected, and each lists its steps:
`src/lib/submitBrief.ts` (the form) and `src/lib/auth.ts` (sign in and sign up).

## Before going live

- Replace the placeholder projects. All six are concepts, not client work.
- Fill in WhatsApp, Bale and phone in `src/content/channels.ts`.
- Connect the form and update `successBody` in `src/content/brief.ts`.
- Connect accounts, or remove `<Account />` from `Brief.tsx` until they work.
