/** Finds out where the line of a section has to run. Nothing is drawn here; see Tree.tsx. */
import { wearDown, type Worn } from "@/lib/pixels/worn";

/** Must match the media queries that use --rail in tokens.css. */
export const SPLIT = "(min-width: 1000px)";
/** Distance of the line from the right edge of the content on phones. */
export const RAIL = 3;

/** Room between the end of a branch and what it points at. */
const GAP = 14;
/** Height in which the line parts or closes around a loop. */
const PART = 64;
/** Height in which the line spreads into the fan. */
const SPREAD = 130;
/** Radius of the corners where the line turns aside. */
const TURN = 28;

export type Branch = { d: string; twig: boolean; at: number; worn?: Worn };

/** The stretch of line that leads into a section through a pixel transition (components/PixelSeam). */
export type Entry = {
  d: string;
  /** The line grows down through the pixels, or from right to left. */
  way: "down" | "side";
  /** Where the pixels begin and end, as a y or an x. */
  from: number;
  to: number;
  /** Transitions the line has behind it when it comes out of the pixels; see WEAR in worn.ts. */
  wear: number;
  /** The line's own x, where its squares line up. */
  middle: number;
};

export type Shape = {
  width: number;
  height: number;
  /** Where the line runs down. */
  x: number;
  trunk: string[];
  branches: Branch[];
  entry?: Entry;
  /** The turn out of the section through its left edge. */
  exit?: string;
  /** The same trunk and exit in pieces, once a transition has broken the line. */
  worn?: { trunk: Worn[]; exit?: Worn };
};

export type Arrival = { el: HTMLElement; at: number };
type Box = { left: number; right: number; top: number; bottom: number };

/** How the line leaves a section: under the pixels of the next one, or aside (components/SidePass). */
export type Leaves = "down" | "aside";

export const NOTHING: Shape = { width: 0, height: 0, x: 0, trunk: [], branches: [] };

/** The place inside the section, ignoring transforms that are still running. */
function place(el: HTMLElement, section: HTMLElement): Box {
  let left = 0;
  let top = 0;
  let at: HTMLElement | null = el;
  while (at && at !== section) {
    left += at.offsetLeft;
    top += at.offsetTop;
    at = at.offsetParent as HTMLElement | null;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
}

/** `out` and `into` are the heights at which the line leaves and enters sideways (Tree.module.css). */
export function measure(
  section: HTMLElement,
  leaves: Leaves | undefined,
  wear: number,
  out: number,
  into: number,
) {
  const width = section.offsetWidth;
  const height = section.offsetHeight;
  const wide = window.matchMedia(SPLIT).matches;
  const x = wide ? width / 2 : width - parseFloat(getComputedStyle(section).paddingRight) - RAIL;

  const entry = entryOf(section, x, wear, out, into);
  const start = entry ? (entry.way === "down" ? entry.to : into + cornerAt(width - x)) : 0;
  let end = height;
  if (leaves === "down") end -= seamAfter(section);
  if (leaves === "aside") end = out - TURN;
  const exit = leaves === "aside" ? `M${x} ${end}q0 ${TURN} ${-TURN} ${TURN}H0` : undefined;

  const found = find(section);
  const { trunk, branches, arrivals } = wide
    ? wideLines(found, x, start, end)
    : narrowLines(found, x, start, end);
  const shape: Shape = { width, height, x, trunk, branches, entry, exit };
  return { shape, arrivals };
}

/** Adds the broken look of every piece. */
export function wearShape(shape: Shape, wear: number): Shape {
  const { x, trunk, branches, exit } = shape;
  return {
    ...shape,
    branches: branches.map((branch, i) => ({
      ...branch,
      worn: wearDown(branch.d, wear, x, i * 5 + 200 + wear, branch.twig),
    })),
    worn: {
      trunk: trunk.map((d, i) => wearDown(d, wear, x, i * 7 + wear)),
      exit: exit ? wearDown(exit, wear, x, 90 + wear) : undefined,
    },
  };
}

type Found = { el: HTMLElement; box: Box; middle: number }[];

function find(section: HTMLElement) {
  const all = (name: string): Found =>
    [...section.querySelectorAll<HTMLElement>(`[data-${name}]`)].map((el) => {
      const bud = place(el.querySelector<HTMLElement>("[data-bud]") ?? el, section);
      return { el, box: place(el, section), middle: (bud.top + bud.bottom) / 2 };
    });
  return { loops: all("loop"), fan: all("fan"), leaves: all("branch") };
}

/** How far the next section's pixels reach up into this one. */
function seamAfter(section: HTMLElement) {
  const seam = section.nextElementSibling?.querySelector<HTMLElement>('[data-seam="above"]');
  return seam ? -seam.offsetTop : 0;
}

/** On phones the line runs close to the right edge, so its corner there is smaller. */
const cornerAt = (room: number) => Math.min(TURN, room * 0.6);

function entryOf(
  section: HTMLElement,
  x: number,
  wear: number,
  out: number,
  into: number,
): Entry | undefined {
  const seam = section.querySelector<HTMLElement>("[data-seam]");
  if (!seam) return undefined;
  if (seam.dataset.seam === "above") {
    const from = seam.offsetTop;
    const to = from + seam.offsetHeight;
    return { d: `M${x} ${from}V${to}`, way: "down", from, to, wear, middle: x };
  }
  // In at the right edge of the empty room, up through the pixels, then down the section.
  const r = cornerAt(section.offsetWidth - x);
  const from = seam.offsetLeft + seam.offsetWidth;
  const to = Math.max(seam.offsetLeft, x + r);
  const bend = (from - to) * 0.55;
  return {
    // It starts a little early, because the edge of the room covers the end of the line before.
    d: `M${from + 4} ${out}H${from}C${from - bend} ${out} ${to + bend} ${into} ${to} ${into}H${x + r}q${-r} 0 ${-r} ${r}`,
    way: "side",
    from,
    to,
    wear,
    middle: x,
  };
}

/** Phones: down the right edge, with a branch to everything. */
function narrowLines({ loops, fan, leaves }: ReturnType<typeof find>, x: number, start: number, end: number) {
  const branches: Branch[] = [];
  const arrivals: Arrival[] = [];
  const r = 14;
  for (const { el, box, middle } of [...loops, ...leaves, ...fan]) {
    // Something tall is reached near its top, not in the middle.
    const y = Math.min(middle, box.top + 60);
    const at = y - r;
    branches.push({ d: `M${x} ${at}q0 ${r} ${-r} ${r}H${box.right + 6}`, twig: el.dataset.branch === "twig", at });
    arrivals.push({ el, at });
    el.dataset.side = "left";
  }
  const last = fan.length ? Math.max(...branches.map((b) => b.at)) : end;
  return { trunk: [`M${x} ${start}V${last}`], branches, arrivals };
}

/** Wide screens: down the middle, parting around the loops, with branches to both sides. */
function wideLines({ loops, fan, leaves }: ReturnType<typeof find>, x: number, start: number, end: number) {
  const trunk: string[] = [];
  const branches: Branch[] = [];
  const arrivals: Arrival[] = [];
  const closed: number[] = [0];
  let y = start;
  for (const { el, box } of loops) {
    const held = el.dataset.loop === "held";
    const room = held ? 64 : 32;
    const top = box.top - PART - 8;
    const bottom = box.bottom + PART + 8;
    trunk.push(`M${x} ${y}V${top}`);
    for (const edge of [box.right, box.left]) {
      const out = Math.sign(edge - x);
      const arm = edge + room * out;
      trunk.push(
        `M${x} ${top}C${x} ${top + PART * 0.8} ${arm} ${top + PART * 0.1} ${arm} ${top + PART}` +
          `V${bottom - PART}C${arm} ${bottom - PART * 0.1} ${x} ${bottom - PART * 0.8} ${x} ${bottom}`,
      );
      if (!held) continue;
      for (const share of [0.2, 0.5, 0.8]) {
        const to = box.top + (box.bottom - box.top) * share;
        branches.push({ d: `M${arm} ${to - 44}C${arm} ${to - 8} ${arm - 20 * out} ${to} ${edge} ${to}`, twig: false, at: to - 44 });
      }
    }
    arrivals.push({ el, at: top });
    closed.push(bottom);
    y = bottom;
  }

  if (fan.length) {
    const tips = Math.min(...fan.map(({ box }) => box.top)) - GAP;
    const split = tips - SPREAD;
    trunk.push(`M${x} ${y}V${split}`);
    for (const { el, box } of fan) {
      const to = (box.left + box.right) / 2;
      branches.push({ d: `M${x} ${split}C${x} ${split + SPREAD * 0.7} ${to} ${split + SPREAD * 0.2} ${to} ${tips}`, twig: false, at: split });
      arrivals.push({ el, at: split });
    }
  } else {
    trunk.push(`M${x} ${y}V${end}`);
  }

  for (const { el, box, middle } of leaves) {
    const right = (box.left + box.right) / 2 > x;
    const to = right ? box.left - GAP : box.right + GAP;
    const rise = Math.min(Math.abs(to - x) * 0.8, 90);
    // Never from inside a loop.
    const at = Math.max(middle - rise, ...closed.filter((closing) => closing < middle));
    branches.push({
      d: `M${x} ${at}C${x} ${at + (middle - at) * 0.85} ${x + (to - x) * 0.35} ${middle} ${to} ${middle}`,
      twig: el.dataset.branch === "twig",
      at,
    });
    arrivals.push({ el, at });
    el.dataset.side = right ? "right" : "left";
  }
  return { trunk, branches, arrivals };
}
