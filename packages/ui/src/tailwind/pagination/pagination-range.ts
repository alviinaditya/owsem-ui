// Generated from components/pagination by scripts/build-tailwind.ts; do not edit.
// No "use client": a plain function, for Server Components too.

/**
 * A page number, or a marker where pages are left out: `"ellipsis-start"` before the pages around
 * the current one, `"ellipsis-end"` after them. They differ, so an item is its own React key;
 * narrow with `typeof item === "number"`.
 */
export type PaginationRangeItem = number | "ellipsis-start" | "ellipsis-end";

export interface PaginationRangeOptions {
  /** The current page, from 1. Clamped to 1 and `pageCount`. */
  page: number;
  /** How many pages there are. None (0) gives an empty range. */
  pageCount: number;
  /** Pages shown on each side of the current one. @default 1 */
  siblings?: number | undefined;
  /** Pages always shown at the start and at the end. @default 1 */
  boundaries?: number | undefined;
}

const span = (from: number, to: number): number[] =>
  to < from ? [] : Array.from({ length: to - from + 1 }, (_, i) => from + i);

const whole = (value: number | undefined, fallback: number): number =>
  Math.max(0, Math.floor(Number.isFinite(value) ? (value as number) : fallback));

/**
 * The page numbers to show, with a marker where pages are left out: the first and last
 * `boundaries`, and `siblings` on each side of the current page. The list keeps one length,
 * `2 × boundaries + 2 × siblings + 3`, whatever the page, so the buttons do not shift under the
 * pointer; a marker always stands for two pages or more (a single one is shown instead).
 *
 *   paginationRange({ page: 6, pageCount: 20 })
 *   // [1, "ellipsis-start", 5, 6, 7, "ellipsis-end", 20]
 */
export function paginationRange({
  page,
  pageCount,
  siblings,
  boundaries,
}: PaginationRangeOptions): PaginationRangeItem[] {
  const count = whole(pageCount, 0);
  const s = whole(siblings, 1);
  const b = whole(boundaries, 1);
  if (count === 0) return [];
  // Everything fits in the slots the list always has.
  if (count <= 2 * b + 2 * s + 3) return span(1, count);
  const current = Math.min(count, Math.max(1, Math.floor(Number.isFinite(page) ? page : 1)));

  const start = span(1, b);
  const end = span(count - b + 1, count);
  // The window around the current page, pushed in from the ends so the length stays the same.
  const from = Math.max(Math.min(current - s, count - b - 2 * s - 1), b + 2);
  const to = Math.min(Math.max(current + s, b + 2 * s + 2), count - b - 1);

  return [
    ...start,
    from > b + 2 ? "ellipsis-start" : b + 1,
    ...span(from, to),
    to < count - b - 1 ? "ellipsis-end" : count - b,
    ...end,
  ];
}
