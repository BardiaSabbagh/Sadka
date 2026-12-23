/**
 * The pixel engine behind the hero, the laptop screen and the footer wordmark.
 *
 * A field is a set of square cells split into groups. Each group has a level from 0 (all off)
 * to 1 (all on). Lit cells keep blinking off and back on at random, so a shape never looks
 * finished, and cells near the pointer go fully dark for a moment.
 *
 * The class knows nothing about React or scrolling: call `update` and `draw` once per frame.
 */

export type Cell = { x: number; y: number; size: number };

type LiveCell = Cell & {
  /** Position in the random switch-on order. */
  order: number;
  lit: boolean;
  nextToggle: number;
  darkUntil: number;
  alpha: number;
  shade: number;
  /** 1 right after switching on, then cools down to the base colour. */
  heat: number;
};

type Group = { level: number; cells: LiveCell[]; asleep: boolean };

type Rgb = [number, number, number];

const CREAM: Rgb = [237, 225, 195];
const GLOW: Rgb = [255, 82, 107];
const HEAT_STEPS = 8;

/** Precomputed cream → glow ramp; building colour strings per cell per frame is slow. */
const ramp = Array.from({ length: HEAT_STEPS + 1 }, (_, i) => {
  const t = i / HEAT_STEPS;
  return `rgb(${CREAM.map((c, k) => Math.round(c + (GLOW[k] - c) * t)).join(",")})`;
});

const between = (min: number, max: number) => min + Math.random() * (max - min);

export class PixelField {
  private groups: Group[] = [];
  pointer: { x: number; y: number } | null = null;
  pointerRadius = 64;

  constructor(private readonly still = false) {}

  /** Replaces all shapes but keeps the current level of each group (used on resize). */
  setGroups(shapes: Cell[][]) {
    const now = performance.now();
    this.groups = shapes.map((cells, i) => {
      const level = this.groups[i]?.level ?? 0;
      return {
        level,
        asleep: false,
        cells: cells.map((cell) => {
          const order = Math.random();
          const lit = Math.random() > 0.1;
          return {
            ...cell,
            order,
            lit,
            nextToggle: now + between(200, 9000),
            darkUntil: 0,
            alpha: order < level && lit ? 1 : 0,
            shade: between(0.8, 1),
            heat: 0,
          };
        }),
      };
    });
  }

  setLevel(group: number, level: number) {
    const g = this.groups[group];
    if (!g) return;
    g.level = level;
    if (level > 0) g.asleep = false;
  }

  update(now: number, dt: number) {
    const fadeIn = 1 - Math.exp(-dt / 80);
    const fadeOut = 1 - Math.exp(-dt / 50);
    const cool = Math.exp(-dt / 260);
    const radiusSq = this.pointerRadius ** 2;

    for (const group of this.groups) {
      if (group.asleep) continue;
      let visible = false;

      for (const c of group.cells) {
        if (!this.still && now > c.nextToggle) {
          c.lit = !c.lit;
          // Long on, short off: about one cell in ten is missing at any moment.
          c.nextToggle = now + (c.lit ? between(1500, 11000) : between(150, 1400));
        }
        if (this.pointer) {
          const dx = c.x + c.size / 2 - this.pointer.x;
          const dy = c.y + c.size / 2 - this.pointer.y;
          if (dx * dx + dy * dy < radiusSq) c.darkUntil = now + between(250, 900);
        }

        const on = c.order < group.level && c.lit && now > c.darkUntil;
        if (on && c.alpha < 0.05) c.heat = 1;
        c.alpha += ((on ? 1 : 0) - c.alpha) * (on ? fadeIn : fadeOut);
        if (!on && c.alpha < 0.01) c.alpha = 0;
        c.heat *= cool;
        if (c.alpha > 0) visible = true;
      }

      if (group.level === 0 && !visible) group.asleep = true;
    }
  }

  /** The caller sets any transform on `ctx` first. */
  draw(ctx: CanvasRenderingContext2D) {
    for (const group of this.groups) {
      if (group.asleep) continue;
      for (const c of group.cells) {
        if (c.alpha === 0) continue;
        ctx.globalAlpha = c.alpha * c.shade;
        ctx.fillStyle = ramp[Math.round(c.heat * HEAT_STEPS)];
        ctx.fillRect(c.x, c.y, c.size * 0.88, c.size * 0.88);
      }
    }
    ctx.globalAlpha = 1;
  }
}
