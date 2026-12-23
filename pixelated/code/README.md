# Sadka

Demo website for Sadka: one Persian (RTL) page told as a scroll story.
Built with Next.js (App Router), React and TypeScript. Styling is plain CSS Modules, there is no animation library, and the laptop is drawn with three.js.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## Where things are

```
src/
  app/          layout, page (section order) and tab icon
  content/      ALL text and data: start here for copy changes
  components/   one folder per section, each with its own CSS module
  lib/          scroll driver, pixel engine, maths, form submission
  styles/       tokens.css (colours, fonts) and globals.css
public/work/    showcase artwork
```

| I want to change… | Edit |
| --- | --- |
| Any text | the matching file in `src/content/` |
| A colour or font | `src/styles/tokens.css` (canvas colours: `PixelField.ts`, `Hero.tsx`, `Laptop.tsx`, `laptopModel.ts`, `TextWall.tsx`, and the transition props in `page.tsx`) |
| A showcase project | `src/content/projects.ts` and an image in `public/work/` |
| A team member | `src/content/team.ts` (avatars: `src/lib/pixels/emblems.ts`) |
| A service slide | `src/content/services.ts` (icons: `src/lib/pixels/icons.ts`) |
| Receipt lines | `src/content/receipt.ts`; `cost` is the number of $ signs |
| How a text appears | `Rise` (comes up line by line) for most text, `Typed` (types out) for the team cards and contact, `RollTitle` (pixel font, letters roll on hover) for the big titles |
| How long a scene lasts | `height` of `.wrapper` in that section's CSS module |

## Page order

| Section | Component | Link |
| --- | --- | --- |
| Pixel hero, then the dive into مزیت رقابتی | `Hero` | `#top`, `#advantage` |
| Six advantages (text: `content/advantage.ts`) | `Advantages` | |
| Savings receipt | `Receipt` | |
| Laptop: services, then steps | `Laptop` | `#services` |
| Team | `Team` | `#team` |
| Showcase | `Work` | `#work` |
| Collaboration form | `Brief` | `#process` |
| Contact and footer | `Contact` | `#contact` |

## Shared pieces

- `Rise`: text comes up from behind an invisible edge, line by line, when it scrolls into view.
- `Typed`: types a text out when it scrolls into view.
- `RollTitle`: big pixel title that rises in; its letters roll like slot-machine reels on hover. It keeps Persian letters joined.
- `PixelSeam`: the pixel fight between two sections. Passed to the section it leads into as `entrance`, with the colours of both. `SeamRoom` makes empty space for it. `--seam` and `--tail` in `tokens.css` set how far it reaches before and after the border.
- `GlitchCover`: full-screen version (showcase to form): the page stands still while it fills the screen and dissolves. `--hold` in `tokens.css` sets how long. `useFinishScroll` finishes it when the visitor stops halfway.
- `SidePass`: sideways version (form to contact): one section leaves to the right, the next enters from the left.
- All of them draw with `lib/pixels/glitch.ts`. `seamCell` there sets how small, and so how many, the pixels are.
- `TextWall`: the repeating slogan behind a section.
- `Laptop/laptopModel.ts`: the 3D laptop, built in code. Loaded on demand because three.js is large.

## Two ideas to understand first

**Scroll scenes** (`lib/useScrollScene.ts`). A scene is a tall wrapper whose first child is a sticky,
full-height stage. The hook reports progress from 0 to 1 on every frame, and the component writes styles
straight to DOM refs. Do not set React state on every frame.

**Pixel fields** (`lib/pixels/PixelField.ts`). `shapes.ts` turns the logo, words and icons into cells.
`PixelField` blinks them, darkens those near the pointer and draws them. Each group has a level from
0 (off) to 1 (on). The slogan uses a small built-in alphabet, `GLYPHS` in `shapes.ts`, so add any missing
letter there before changing the slogan.

Both respect `prefers-reduced-motion`.

## Back end

There is none yet. The form calls `submitBrief()` in `src/lib/submitBrief.ts`, which sends nothing.
That file lists the steps to connect a real API. Nothing else needs to know how delivery works.

## Before going live

- Replace the placeholder projects. The Nike and Cafe Tehroon entries are concepts, not client work.
- Add the Bale link in `src/content/site.ts`. The row stays hidden until then.
- Connect the form and update `successBody` in `src/content/brief.ts`.
