// Generated from components/pie-chart by scripts/build-tailwind.ts; do not edit.
// A slice's outline, around (0, 0). Angles are turns, clockwise from 12 o'clock.

const TURN = Math.PI * 2;

const round = (value: number) => Math.round(value * 100) / 100;

/** The point at a radius and an angle in radians. */
const at = (radius: number, angle: number) =>
  `${round(radius * Math.sin(angle))},${round(-radius * Math.cos(angle))}`;

/** A circle as two arcs; the hole runs the other way, so it is left unfilled. */
const circle = (radius: number, sweep: 0 | 1) =>
  `M${at(radius, 0)}A${radius},${radius} 0 1 ${sweep} ${at(radius, Math.PI)}` +
  `A${radius},${radius} 0 1 ${sweep} ${at(radius, 0)}Z`;

export interface PieSlice {
  from: number;
  to: number;
  radius: number;
  /** The inner radius: 0 for a pie. */
  hole: number;
  /** The space between two slices, the same width from the center out. */
  gap: number;
  /** How round the corners are, where the slice is wide enough. */
  corner: number;
}

/** A slice as a path; one that is the whole turn is a disc, or a ring, with no gap. */
export function pieSlice({ from, to, radius, hole, gap, corner }: PieSlice): string {
  if (to - from >= 0.99999) return circle(radius, 1) + (hole ? circle(hole, 0) : "");
  const start = from * TURN;
  const end = to * TURN;
  const half = (end - start) / 2;
  // How far a side of the slice reaches from its middle, at most a right angle's.
  const spread = half < Math.PI / 2 ? Math.sin(half) : 1;
  // A thin slice gives up some of its gap rather than vanish.
  const inset = Math.min(gap / 2, (radius * spread) / 2);
  const ringed = hole * spread > inset;
  const room = (radius - hole) / 2;
  // A corner of less than a pixel is left sharp.
  const sharp = (size: number) => (size < 1 ? 0 : Math.min(size, corner, room));
  const outer = sharp((radius * spread - inset) / (1 + spread));
  // A point on a side, `inset` from the edge of the slice's turn, `along` it from the center.
  const side = (angle: number, along: number, into: 1 | -1) =>
    at(Math.hypot(along, inset), angle + into * Math.atan2(inset, along));
  // Where a corner's circle touches a side, and the turn it takes from the arc.
  const touch = (center: number, size: number) => ({
    along: Math.sqrt(Math.max(0, center ** 2 - (inset + size) ** 2)),
    turn: Math.asin(Math.min(1, (inset + size) / center)),
  });
  const arc = (size: number, sweep: 0 | 1, large: boolean, point: string) =>
    `A${round(size)},${round(size)} 0 ${large ? 1 : 0} ${sweep} ${point}`;
  const rim = touch(radius - outer, outer);
  const first =
    `M${side(start, rim.along, 1)}` +
    arc(outer, 1, false, at(radius, start + rim.turn)) +
    arc(radius, 1, end - start - 2 * rim.turn > Math.PI, at(radius, end - rim.turn)) +
    arc(outer, 1, false, side(end, rim.along, -1));
  if (!ringed) {
    // The sides meet at a point near the center.
    const point = half < Math.PI / 2 ? inset / Math.sin(half) : inset;
    return `${first}L${at(point, start + half)}Z`;
  }
  const inner = sharp(spread < 1 ? (hole * spread - inset) / (1 - spread) : corner);
  const core = touch(hole + inner, inner);
  return (
    `${first}L${side(end, core.along, -1)}` +
    arc(inner, 1, false, at(hole, end - core.turn)) +
    arc(hole, 0, end - start - 2 * core.turn > Math.PI, at(hole, start + core.turn)) +
    `${arc(inner, 1, false, side(start, core.along, 1))}Z`
  );
}

/** A value that can be part of a whole: a finite number of zero or more. */
export const pieValue = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

/** Each value's share of their total, 0 where there is none. */
export function pieShares(values: readonly (number | null)[]): number[] {
  const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  return values.map((value) => (total && value ? value / total : 0));
}

/** The slice at a point from the center, mirrored right to left, or none outside the ring. */
export function pieAt(
  x: number,
  y: number,
  shares: readonly number[],
  radius: number,
  hole: number,
): number | undefined {
  const distance = Math.hypot(x, y);
  if (distance > radius || distance < hole) return;
  const turn = (Math.atan2(x, -y) / TURN + 1) % 1;
  let to = 0;
  for (const [index, share] of shares.entries()) {
    to += share;
    if (share && turn < to) return index;
  }
}
