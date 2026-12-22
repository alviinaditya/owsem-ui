// Generated from components/chart by scripts/build-tailwind.ts; do not edit.
// The math of a Chart: nice ticks, and the paths of its lines, areas, and bars.

/** A value, or none: a gap in a line, no bar. */
export type ChartValue = number | null;

export interface ChartScale {
  min: number;
  max: number;
  ticks: number[];
}

/** The step of 1, 2, or 5 × 10ⁿ at least as large as `raw`. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * power;
}

/**
 * About `count` intervals of round numbers that hold every value and zero. With `intervals` and no
 * value below zero, exactly that many, so a second axis' ticks sit on the first one's grid lines.
 */
export function chartScale(
  values: readonly ChartValue[],
  count: number,
  intervals?: number,
): ChartScale {
  let low = 0;
  let high = 0;
  for (const value of values) {
    if (value === null) continue;
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  if (low === high) high = 1;
  const aligned = low === 0 ? intervals : undefined;
  const raw = (high - low) / Math.max(1, aligned ?? count);
  let step = niceStep(raw);
  // A fixed count wastes less headroom with 2.5 too, where its ticks stay whole.
  // Only a step of 5 × 10ⁿ can be twice what is needed.
  if (aligned && step >= 20 && raw <= step / 2) step /= 2;
  const from = Math.floor(low / step);
  const to = aligned ?? Math.ceil(high / step);
  // Multiplying each index keeps 0.1 steps from drifting; rounding drops the float noise.
  const ticks = Array.from({ length: to - from + 1 }, (_, i) =>
    Number(((from + i) * step).toPrecision(12)),
  );
  return { min: ticks[0] ?? 0, max: ticks.at(-1) ?? 1, ticks };
}

/** A series' place in a stack: each category's bar runs from `base` to `end`. */
export interface ChartSegment {
  base: number[];
  end: number[];
  /** Whether it is the stack's far end there, which is the one rounded. */
  outer: boolean[];
}

/**
 * The segments of one stack's series, the first at zero: values above zero pile up, those below pile
 * down. A hidden or missing value takes no room, at the place it would grow from.
 */
export function chartStack(
  series: readonly { values: readonly ChartValue[]; hidden: boolean }[],
): ChartSegment[] {
  const up: number[] = [];
  const down: number[] = [];
  const ends: Record<string, boolean[]> = {};
  return series.map(({ values, hidden }) => {
    const segment: ChartSegment = { base: [], end: [], outer: [] };
    values.forEach((value, i) => {
      const under = value !== null && value < 0;
      const pile = under ? down : up;
      const size = hidden ? 0 : (value ?? 0);
      const base = pile[i] ?? 0;
      const end = base + size;
      pile[i] = end;
      segment.base[i] = base;
      segment.end[i] = end;
      if (!size) return;
      const key = `${under}${i}`;
      const before = ends[key];
      if (before) before[i] = false;
      segment.outer[i] = true;
      ends[key] = segment.outer;
    });
    return segment;
  });
}

export type ChartCurve = "smooth" | "linear";

type Point = readonly [x: number, y: number];

/** The runs of points between gaps. */
export function chartSegments(xs: readonly number[], ys: readonly ChartValue[]): Point[][] {
  const segments: Point[][] = [];
  let run: Point[] | undefined;
  xs.forEach((x, i) => {
    const y = ys[i];
    if (y === null || y === undefined) {
      run = undefined;
      return;
    }
    if (!run) {
      run = [];
      segments.push(run);
    }
    run.push([x, y]);
  });
  return segments;
}

const n = (value: number): number => Math.round(value * 100) / 100;

/**
 * A path through the points. `smooth` is a monotone cubic (Fritsch and Carlson): it never dips
 * below or rises above the values it joins, so no sale is drawn that did not happen.
 */
export function chartLine(points: readonly Point[], curve: ChartCurve): string {
  const [first, ...rest] = points;
  if (!first) return "";
  let d = `M${n(first[0])},${n(first[1])}`;
  if (curve === "linear" || points.length < 3) {
    for (const [x, y] of rest) d += `L${n(x)},${n(y)}`;
    return d;
  }
  const slopes = rest.map(([x, y], i) => {
    const [px, py] = points[i] as Point;
    return (y - py) / (x - px || 1);
  });
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before === undefined) return after ?? 0;
    if (after === undefined) return before;
    // A peak or a trough is flat; elsewhere the harmonic mean stays within both slopes.
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  rest.forEach(([x, y], i) => {
    const [px, py] = points[i] as Point;
    const third = (x - px) / 3;
    const start = py + (tangents[i] as number) * third;
    const end = y - (tangents[i + 1] as number) * third;
    d += `C${n(px + third)},${n(start)} ${n(x - third)},${n(end)} ${n(x)},${n(y)}`;
  });
  return d;
}

/** The line, closed down to `base`. */
export function chartArea(points: readonly Point[], curve: ChartCurve, base: number): string {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return "";
  return `${chartLine(points, curve)}L${n(last[0])},${n(base)}L${n(first[0])},${n(base)}Z`;
}

/** A bar's width, and the whole group's, for `count` bars in a category `band` wide. */
export function chartBarGroup(band: number, count: number): { bar: number; width: number } {
  // 70% of the category, 2px between neighbors, and no wider than 48px.
  const bar = Math.max(1, Math.min(48, (band * 0.7 - 2 * (count - 1)) / count));
  return { bar, width: count * bar + 2 * (count - 1) };
}

/** A bar from `base` to `end`, up or down, with the far corners `radius` round. */
export function chartBar(x: number, width: number, base: number, end: number, radius = 4): string {
  const height = Math.abs(base - end);
  const r = Math.min(radius, width / 2, height);
  const s = end <= base ? 1 : -1;
  return (
    `M${n(x)},${n(base)}V${n(end + s * r)}Q${n(x)},${n(end)} ${n(x + r)},${n(end)}` +
    `H${n(x + width - r)}Q${n(x + width)},${n(end)} ${n(x + width)},${n(end + s * r)}V${n(base)}Z`
  );
}
