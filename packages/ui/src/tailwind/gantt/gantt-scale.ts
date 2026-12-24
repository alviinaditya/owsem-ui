// Generated from components/gantt by scripts/build-tailwind.ts; do not edit.
// The math of the time axis: days as whole numbers, the range shown, and the connectors' paths.

import { addDays, day, daysBetween, startOfWeek, type Weekday } from "../lib/dates";
import type { GanttItem, GanttRange, GanttScale } from "./gantt-types";

const EPOCH = day(2000, 0, 1);

/** A day as a number that can be added to and tweened. */
export const dayNumber = (date: Date): number => daysBetween(EPOCH, date);
export const dayDate = (n: number): Date => addDays(EPOCH, n);

/** An item's first and last day as numbers; a milestone has one. */
export function itemDays(item: GanttItem): { start: number; end: number } {
  const start = dayNumber(item.start);
  const end = item.milestone || !item.end ? start : Math.max(start, dayNumber(item.end));
  return { start, end };
}

/** What an item waits for: each once, and only other items that are there. */
export const waitsFor = (item: GanttItem, ids: { has: (id: string) => boolean }): string[] =>
  [...new Set(item.dependsOn)].filter((other) => other !== item.id && ids.has(other));

export interface Days {
  first: number;
  count: number;
}

/**
 * The days shown: `range`, or the items and today with a week of room before and weeks after.
 * In the month scale a column is a week, so it starts and ends on whole weeks. At least `least`
 * days, to fill the box.
 */
export function shownDays({
  items,
  range,
  today,
  scale,
  weekStartsOn,
  least = 0,
}: {
  items: readonly GanttItem[];
  range: GanttRange | undefined;
  today: number | null;
  scale: GanttScale;
  weekStartsOn: Weekday;
  least?: number;
}): Days {
  const week = (n: number) => dayNumber(startOfWeek(dayDate(n), weekStartsOn));
  let first: number;
  let last: number;
  if (range) {
    first = dayNumber(range.start);
    last = Math.max(first, dayNumber(range.end));
    if (scale === "month") {
      first = week(first);
      last = week(last) + 6;
    }
  } else {
    let low = today ?? Number.POSITIVE_INFINITY;
    let high = today ?? Number.NEGATIVE_INFINITY;
    for (const item of items) {
      const { start, end } = itemDays(item);
      low = Math.min(low, start);
      high = Math.max(high, end);
    }
    // Nothing to show, and the server does not know today.
    if (low > high) return { first: 0, count: 0 };
    first = week(low - 7);
    last = week(high + (scale === "month" ? 56 : 14)) + 6;
    if (last - first + 1 < least) last = first + Math.ceil(least / 7) * 7 - 1;
  }
  return { first, count: last - first + 1 };
}

export interface MonthSegment {
  /** Days from the first day shown. */
  at: number;
  days: number;
  date: Date;
}

/** The months the days cross, each with where it starts and how many of its days show. */
export function monthSegments({ first, count }: Days): MonthSegment[] {
  const segments: MonthSegment[] = [];
  for (let at = 0; at < count; ) {
    const date = dayDate(first + at);
    const next = dayNumber(day(date.getFullYear(), date.getMonth() + 1, 1)) - first;
    segments.push({ at, days: Math.min(next, count) - at, date });
    at = next;
  }
  return segments;
}

// How far a connector runs out of a bar before it turns, and the rounding of its turns.
const STUB = 10;
const TURN = 6;

type Point = readonly [number, number];

/** A path through the points, each corner rounded as far as its two sides allow. */
function rounded(points: readonly Point[]): string {
  const to = (from: Point, towards: Point, by: number): Point => {
    const length = Math.hypot(towards[0] - from[0], towards[1] - from[1]) || 1;
    const t = by / length;
    return [from[0] + (towards[0] - from[0]) * t, from[1] + (towards[1] - from[1]) * t];
  };
  const at = ([x, y]: Point) => `${+x.toFixed(2)} ${+y.toFixed(2)}`;
  let d = `M${at(points[0] as Point)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const before = points[i - 1] as Point;
    const corner = points[i] as Point;
    const after = points[i + 1] as Point;
    const r = Math.min(
      TURN,
      Math.hypot(corner[0] - before[0], corner[1] - before[1]) / 2,
      Math.hypot(after[0] - corner[0], after[1] - corner[1]) / 2,
    );
    d += `L${at(to(corner, before, r))}Q${at(corner)} ${at(to(corner, after, r))}`;
  }
  return `${d}L${at(points.at(-1) as Point)}`;
}

/**
 * From the end of a predecessor to the start of the item it blocks: out to the right, down (or
 * up), and in from the left. When the item starts too early for that, the path doubles back
 * between the two rows.
 */
export function linkPath(from: Point, to: Point, row: number): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const out = x1 + STUB;
  if (x2 >= out + STUB / 2) {
    return rounded(y1 === y2 ? [from, to] : [from, [out, y1], [out, y2], to]);
  }
  const between = y1 === y2 ? y1 + row / 2 : y1 + (Math.sign(y2 - y1) * row) / 2;
  const back = x2 - STUB;
  return rounded([from, [out, y1], [out, between], [back, between], [back, y2], to]);
}
