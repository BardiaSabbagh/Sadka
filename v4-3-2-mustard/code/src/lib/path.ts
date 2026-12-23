/**
 * Where a path runs. The browser can tell too (getPointAtLength), but far too slowly for the
 * thousands of points the line needs. Knows the commands that Tree/measure.ts uses: M V H C q.
 */
type Place = { x: number; y: number };

/** Straight pieces that stand in for one curve. */
const PIECES = 40;

export function trace(d: string) {
  const points: Place[] = [];
  /** Length of the path up to each point. */
  const lengths: number[] = [];
  let x = 0;
  let y = 0;
  const to = (nextX: number, nextY: number) => {
    lengths.push(points.length ? lengths[lengths.length - 1] + Math.hypot(nextX - x, nextY - y) : 0);
    x = nextX;
    y = nextY;
    points.push({ x, y });
  };
  const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const [x0, y0] = [x, y];
    for (let i = 1; i <= PIECES; i++) {
      const t = i / PIECES;
      const u = 1 - t;
      const mix = (a: number, b: number, c: number, e: number) =>
        u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * e;
      to(mix(x0, x1, x2, x3), mix(y0, y1, y2, y3));
    }
  };

  for (const [, command, rest] of d.matchAll(/([MVHCq])([^MVHCq]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    if (command === "M") to(n[0], n[1]);
    if (command === "V") to(x, n[0]);
    if (command === "H") to(n[0], y);
    if (command === "C") curve(n[0], n[1], n[2], n[3], n[4], n[5]);
    if (command === "q") {
      // The same curve written with two handles; q counts from where the path is.
      const [cx, cy, ex, ey] = [x + n[0], y + n[1], x + n[2], y + n[3]];
      curve(x + ((cx - x) * 2) / 3, y + ((cy - y) * 2) / 3, ex + ((cx - ex) * 2) / 3, ey + ((cy - ey) * 2) / 3, ex, ey);
    }
  }

  const length = lengths[lengths.length - 1];
  const at = (far: number): Place => {
    let low = 0;
    let high = points.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (lengths[middle] > far) high = middle;
      else low = middle;
    }
    const share = Math.min(1, Math.max(0, (far - lengths[low]) / (lengths[high] - lengths[low] || 1)));
    const [a, b] = [points[low], points[high]];
    return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share };
  };
  return { length, at };
}
