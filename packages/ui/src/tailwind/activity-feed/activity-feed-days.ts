// Generated from components/activity-feed by scripts/build-tailwind.ts; do not edit.
// How the feed names its days, and keeps the items that are leaving in their places. Pure.

import { DAY, dayNumber } from "../lib/day";
import { formatDate, plainSpaces } from "../relative-time/relative-time-format";

const capital = (text: string, locale: string) =>
  text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

/** "Today", "Yesterday", a weekday within the week, then a date. A date without a `now`. */
export function dayLabel(
  time: number,
  now: number | null,
  locale: string,
  timeZone: string | undefined,
): string {
  if (now === null) return formatDate(time, null, locale, timeZone);
  const ago = dayNumber(now, timeZone) - dayNumber(time, timeZone);
  if (ago === 0 || ago === 1) {
    const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    return capital(plainSpaces(format.format(ago ? -ago : 0, "day")), locale);
  }
  if (ago > 1 && ago < 7) {
    const format = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone });
    return capital(format.format(time), locale);
  }
  return formatDate(time, now, locale, timeZone);
}

export interface FeedDay<Item> {
  /** The calendar day, or NaN for an item with no date. */
  day: number;
  time: number;
  entries: Entry<Item>[];
}

export interface Entry<Item> {
  key: string;
  item: Item;
  state: "entering" | "leaving" | undefined;
}

/** Runs of items on the same day; the items are in the order the app gives them. */
export function byDay<Item>(
  entries: readonly Entry<Item>[],
  getTime: (item: Item) => number,
  timeZone: string | undefined,
): FeedDay<Item>[] {
  const days: FeedDay<Item>[] = [];
  for (const entry of entries) {
    const time = getTime(entry.item);
    const day = Math.floor(dayNumber(time, timeZone) * DAY);
    const last = days.at(-1);
    if (last && Object.is(last.day, day)) last.entries.push(entry);
    else days.push({ day, time, entries: [entry] });
  }
  return days;
}

export interface Gone<Item> {
  item: Item;
  /** The key it was after, to stay there. */
  after: string | undefined;
}

export interface Presence<Item> {
  keys: readonly string[];
  items: readonly Item[];
  entering: ReadonlySet<string>;
  leaving: ReadonlyMap<string, Gone<Item>>;
}

/** What entered and what left between the items before and `keys` now. */
export function nextPresence<Item>(
  before: Presence<Item>,
  keys: readonly string[],
  items: readonly Item[],
): Presence<Item> {
  const now = new Set(keys);
  const had = new Set(before.keys);
  // The first items to arrive are a first draw: nothing moves.
  const first = before.keys.length === 0 && before.leaving.size === 0;
  const leaving = new Map([...before.leaving].filter(([key]) => !now.has(key)));
  // After what is drawn before it, which may be leaving too.
  const drawn = entriesOf(before);
  drawn.forEach(({ key, item }, index) => {
    if (!now.has(key) && !leaving.has(key)) {
      leaving.set(key, { item, after: drawn[index - 1]?.key });
    }
  });
  const entering = new Set(
    first ? [] : keys.filter((key) => !had.has(key) || before.entering.has(key)),
  );
  return { keys, items, entering, leaving };
}

/** After `key` has arrived or gone; what stood after a gone one stands where it did. */
export function presenceWithout<Item>(before: Presence<Item>, key: string): Presence<Item> {
  const entering = new Set(before.entering);
  const leaving = new Map(before.leaving);
  const gone = leaving.get(key);
  leaving.delete(key);
  if (gone) {
    for (const [other, one] of leaving) {
      if (one.after === key) leaving.set(other, { ...one, after: gone.after });
    }
  }
  return entering.delete(key) || gone ? { ...before, entering, leaving } : before;
}

/** The items to draw: the current ones, and those leaving, where they were. */
export function entriesOf<Item>(presence: Presence<Item>): Entry<Item>[] {
  const entries: Entry<Item>[] = presence.keys.map((key, index) => ({
    key,
    item: presence.items[index] as Item,
    state: presence.entering.has(key) ? "entering" : undefined,
  }));
  let waiting = [...presence.leaving];
  while (waiting.length > 0) {
    const later: typeof waiting = [];
    for (const one of waiting) {
      const [key, { item, after }] = one;
      const at = entries.findIndex((entry) => entry.key === after);
      if (at < 0 && after !== undefined) later.push(one);
      else entries.splice(at + 1, 0, { key, item, state: "leaving" });
    }
    // Its neighbour is gone: it stands at the top.
    if (later.length === waiting.length) {
      const [lost, ...rest] = later;
      if (lost) entries.unshift({ key: lost[0], item: lost[1].item, state: "leaving" });
      waiting = rest;
    } else waiting = later;
  }
  return entries;
}
