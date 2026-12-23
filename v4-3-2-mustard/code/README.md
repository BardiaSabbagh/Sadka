# Sadka

Version 4.3.2: the growing line of Version 4.2 runs through the pixel transitions of Version 4. Each one breaks it more, until it is nothing but pixels when it reaches the letters of SADKA. The menu is the floating island of Version 4.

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
  lib/          scroll driver, the growing end of the line (tip.ts), pixel drawing (pixels/), liquid glass, logo paths, maths, form submission
  styles/       tokens.css (colours, fonts) and globals.css
public/work/    showcase artwork
```

| I want to change… | Edit |
| --- | --- |
| Any text | the matching file in `src/content/` |
| A colour or font | `src/styles/tokens.css` |
| A showcase project | `src/content/projects.ts` and an image in `public/work/` |
| A team member | `src/content/team.ts` (avatars: `src/lib/emblems.ts`) |
| A service | `src/content/services.ts` |
| Receipt lines | `src/content/receipt.ts`; `cost` is the number of $ signs |
| How long a scene lasts | `height` of `.wrapper` in that section's CSS module |

## Page order

| Section | Component | Link |
| --- | --- | --- |
| Logo, name and slogan; the circle grows into the next section | `Hero` | `#top` |
| Title in the centre, one line splitting into six advantages (text: `content/advantage.ts`) | `Advantages` | `#advantage` |
| Savings receipt: a branch prints each row, its $ signs grow on the other side | `Receipt` | |
| Services, then steps: a branch for each, a twig for every example | `Services` | `#services` |
| Team | `Team` | `#team` |
| Showcase | `Work` | `#work` |
| Collaboration form, one question at a time, then the login popup (`Account`) | `Brief` | `#process` |
| Contact and footer: the line ends in the letters of SADKA, one channel behind each | `Contact` | `#contact` |

## How the motion works

**The line** (`components/Tree`). It starts in `Advantages`, and every later section has a `<Tree />` that
measures the content and draws its part. To give something a branch, add `data-branch` (and the class
`leaf` to uncover it from that side). `data-loop` makes the line run around it. The other marks are
explained at the top of `Tree.tsx`. `lib/tip.ts` decides how far the line has grown.

**Pixel transitions** (`components/PixelSeam`, drawn by `lib/pixels/glitch.ts`). Three borders: Team to Work, Work to Brief,
and the sideways one to Contact, which `components/SidePass` moves. A section takes its seam as `entrance`; the one before
tells its line how to leave (`<Tree leaves="down" />` or `"aside"`). Sizes are `--seam` and `--tail` in `tokens.css`.

**The line in the pixels.** In the pixels the line is drawn by `components/Tree/Crossing.tsx` and `lib/pixels/line.ts` (`JUMP` sets how far pieces
fly). What stays broken afterwards comes from `lib/pixels/worn.ts`: `WEAR` is the broken share after each transition, and
every section passes the number of transitions before it, `<Tree wear={2} />`.

**Scroll scenes** (`lib/useScrollScene.ts`). A scene is a tall wrapper whose first child is a sticky,
full-height stage. The hook reports progress from 0 to 1 on every frame, and the component writes styles
straight to DOM refs. Do not set React state on every frame.

**Typing** (`components/Typed`). Types a text once `active` turns true. The full text is always in the DOM,
so the layout never jumps and screen readers get it in one piece.

**Colours.** `tokens.css` holds navy, cream and mustard. Every section has the class `navy` or `cream` and a
matching `data-tone`, which the header reads. If you reorder sections, swap both so they keep taking turns.

**Liquid glass** (`lib/glass.ts`). A WebGL drawing of each showcase photo under a sheet of glass, made once per
size. Bend, reflections and bevel are the numbers in `FRAGMENT`.

Everything respects `prefers-reduced-motion`.

## Back end

There is none yet. Two files are ready to be connected, and each lists its steps:
`src/lib/submitBrief.ts` (the form) and `src/lib/auth.ts` (sign in and sign up).

The form calls `submitBrief()` in `src/lib/submitBrief.ts`, which sends nothing.
That file lists the steps to connect a real API. Nothing else needs to know how delivery works.

## Before going live

- Replace the placeholder projects. All six are concepts, not client work.
- Fill in WhatsApp, Bale and phone in `src/content/channels.ts`. They show "به‌زودی" until then.
- Connect the form and update `successBody` in `src/content/brief.ts`.
- Connect accounts, or remove `<Account />` from `Brief.tsx` until they work.
