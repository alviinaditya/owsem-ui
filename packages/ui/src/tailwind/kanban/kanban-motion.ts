// Generated from components/kanban by scripts/build-tailwind.ts; do not edit.
/** The numbers that give the board its feel, and the small math the drag loops share. */

export const TEAR = 76; // how far a card is pulled, in px, before it tears free
export const RESIST = 0.55; // how much of the pull it follows until then
export const HOLD_MS = 260; // press and hold on touch
export const GHOST = 0.42; // how strong the faded copy is where a card will land
export const SPRING_LOAD_MS = 650; // hold a card over a collapsed column this long and it opens
export const EDGE = 56; // the auto-scroll zone at the board's sides
export const SCROLL_SPEED = 720; // px per second at the very edge

// Landing: it flies at a point a little past its place, so it arrives moving, as if dropped.
export const FLY = { k: 320, c: 26 };
export const OVERSHOOT = [6, 36] as const; // px past its place, a third of the way it has to go
export const SQUASH = { k: 700, c: 20 }; // the bump, with a little bounce
export const SQUASH_MAX = 0.085; // at most this much shorter along the way it came
export const SQUASH_PER: number = 1 / 22000; // from an arrival this fast (px/s)
export const MIN_BUMP = 520; // set down in place, it lands as if from this fast
export const SWELL = 96; // the swell's width, one size for every card

// Gaps open and close on one critically damped spring, stepped together, so together they
// always add up to exactly one gap.
export const GAP_SPRING = { k: 300, c: 35 };

// The lifted card's body bends with its speed: a point follows it on a soft, underdamped spring.
export const LAG = { k: 400, c: 18 };
export const SETTLE = { k: 900, c: 60 }; // landing straightens it at once
export const ROWS = 8;
export const COLS = 20;
const OVERLAP = 3;
export const LEAD = 0.35; // how far the held part runs ahead, for 1 that the far ends lag
export const BEND_MAX = 1.3;
/** How far the far ends may lag (a soft limit): a short edge bends less than a long one. */
export const bendRoom: (w: number, h: number) => [number, number] = (w, h) => [
  Math.min(30, h * 0.32),
  Math.min(24, w * 0.1),
];

// Columns.
export const SLIDE = { k: 260, c: 26 }; // cards and columns sliding to new places
export const MORPH = { k: 240, c: 24 }; // collapsing or opening
export const COL_FOLLOW = { k: 700, c: 48 }; // a lifted column following the pointer
export const COL_SKEW = { k: 220, c: 11 }; // and its wobble
export const COL_LAND = { k: 300, c: 35 }; // set down, it straightens

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const clamp01 = (v: number): number => clamp(v, 0, 1);

/** The corner radius of a strip `size` deep, in a card with corners of `R`. */
export const stripRadius = (size: number, R: number): number => Math.min(R, size / 2);

/**
 * `n` overlapping strips across a card `across` deep and `along` long: where each starts, how
 * deep it is, and how far its round ends stay in, so that at rest every strip is inside the
 * card's corners and the body is exactly the card.
 */
export function strips(
  n: number,
  across: number,
  along: number,
  R: number,
): { at: number; size: number; inset: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const at = Math.max(0, (i * across) / n - OVERLAP);
    const size = Math.min(across, ((i + 1) * across) / n + OVERLAP) - at;
    const r = stripRadius(size, R);
    const e = Math.min(at + size / 2, across - at - size / 2); // its middle, from the nearer side
    const k = R - r;
    const dy = R - e;
    // Its end's center must be within R - r of the corner's center.
    const end = e >= R || k <= 0 ? r : dy >= k ? R : Math.max(r, R - Math.sqrt(k * k - dy * dy));
    return { at, size, inset: Math.min(along / 2 - r, end - r) };
  });
}

/** CSS's cubic-bezier(x1, y1, x2, y2) at progress `p`. */
function bezier(x1: number, y1: number, x2: number, y2: number): (p: number) => number {
  const at = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (p) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < p) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, lo);
  };
}

export const linear = (p: number): number => p;
export const easeIn: (p: number) => number = bezier(0.42, 0, 1, 1);
export const easeOut: (p: number) => number = bezier(0, 0, 0.58, 1);
export const easeInOut: (p: number) => number = bezier(0.42, 0, 0.58, 1);

/** A timed change on the loop's own clock, so a test can step it. */
export interface Tween {
  values: readonly number[];
  times: readonly number[];
  start: number;
  duration: number;
  ease: (p: number) => number;
}

export const tween = (
  values: readonly number[],
  now: number,
  duration: number,
  ease: (p: number) => number = easeInOut,
  times: readonly number[] = values.map((_, i) => i / Math.max(1, values.length - 1)),
): Tween => ({ values, times, start: now, duration, ease });

/** Where `t` is at `now`; each leg is eased on its own. */
export function sample({ values, times, start, duration, ease }: Tween, now: number): number {
  const p = clamp01((now - start) / duration);
  let i = 0;
  while (i < times.length - 2 && p > (times[i + 1] as number)) i++;
  const from = times[i] as number;
  const span = (times[i + 1] as number) - from || 1;
  const a = values[i] as number;
  return a + ((values[i + 1] as number) - a) * ease(clamp01((p - from) / span));
}

const curves = new Map<string, { easing: string; duration: number }>();
/** A spring's step response (unit mass) as a CSS `linear()` easing, and its length in ms. */
export function springCurve(k: number, c: number): { easing: string; duration: number } {
  const id = `${k}/${c}`;
  const hit = curves.get(id);
  if (hit) return hit;
  let x = 0;
  let v = 0;
  let t = 0;
  const h = 1 / 480;
  const xs: number[] = [0];
  while (t < 3) {
    for (let i = 0; i < 8; i++) {
      v += (-k * (x - 1) - c * v) * h;
      x += v * h;
    }
    t += 8 * h;
    xs.push(x);
    if (t > 0.08 && Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.02) break;
  }
  xs[xs.length - 1] = 1;
  const step = Math.max(1, Math.round(xs.length / 48));
  const points = xs
    .filter((_, i) => i % step === 0 || i === xs.length - 1)
    .map((value) => +value.toFixed(4));
  const curve = { easing: `linear(${points.join(", ")})`, duration: t * 1000 };
  curves.set(id, curve);
  return curve;
}

/** Element.animate on a spring curve, or a plain ease where `linear()` is not understood. */
export function springAnimate(
  el: Element,
  frames: Keyframe[],
  { k, c }: { k: number; c: number },
): Animation {
  const { easing, duration } = springCurve(k, c);
  try {
    return el.animate(frames, { duration, easing });
  } catch {
    return el.animate(frames, {
      duration: duration * 0.8,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  }
}
