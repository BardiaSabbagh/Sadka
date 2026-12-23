# Sadka

Five designs of the same Persian (RTL) website for Sadka, a four-person web, video and social media team.
Open `index.html` to choose a version.

| Version | What makes it different | Site | Code |
| --- | --- | --- | --- |
| 6.2 | Very large letters, a mustard line and sculptures cut into slabs | [v6-2](v6-2/) | [code](v6-2/code/) |
| 4.3.2 (mustard) | A line grows through the page and slowly breaks into pixels | [v4-3-2-mustard](v4-3-2-mustard/) | [code](v4-3-2-mustard/code/) |
| 4.2 | One line runs through the whole page and gives every item a branch | [v4-2](v4-2/) | [code](v4-2/code/) |
| 4 (mustard) | Floating menu and pixel transitions between navy and cream sections | [v4-mustard](v4-mustard/) | [code](v4-mustard/code/) |
| Pixelated | A pixel logo on black that you dive into by scrolling | [pixelated](pixelated/) | [code](pixelated/code/) |

## How it is organised

- `index.html` and `assets/`: the start page.
- `<version>/index.html`: the finished site in a single file. It needs nothing installed.
- `<version>/code/`: the source, built with Next.js, React and TypeScript.

## Edit a version

```
cd v6-2/code
npm install
npm run dev
npm run standalone   # rebuilds v6-2/index.html (not available in the Pixelated version)
```

## Good to know

- These are demos. The contact form and the sign-in popup do not send or store anything.
- The Nike and Cafe Tehroon projects are concept designs, not client work.
