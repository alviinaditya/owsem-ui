// Generated from components/relative-time by scripts/build-tailwind.ts; do not edit.
// What a Relative Time says at a moment, and when that changes. Pure.

import { DAY, dayNumber, nextDayCheck } from "../lib/day";

const MINUTE = 60_000;
const HOUR = 3_600_000;

export type RelativeTimeFormatStyle = "long" | "short" | "narrow";

export interface RelativeOptions {
  locale: string | undefined;
  timeZone: string | undefined;
  formatStyle: RelativeTimeFormatStyle;
  /** Milliseconds past which it is a date. */
  absoluteAfter: number;
}

/** Node and Chrome space their formats with different characters; both become a plain space. */
export const plainSpaces = (text: string): string => text.replace(/[\u2009\u202f]/g, " ");

/** "Dec 25", with the year when it is not `now`'s, or always without a `now`. */
export function formatDate(
  time: number,
  now: number | null,
  locale: string | undefined,
  timeZone: string | undefined,
): string {
  const year = (at: number) => new Date(dayNumber(at, timeZone) * DAY).getUTCFullYear();
  return plainSpaces(
    new Intl.DateTimeFormat(locale, {
      timeZone,
      month: "short",
      day: "numeric",
      year: now !== null && year(time) === year(now) ? undefined : "numeric",
    }).format(time),
  );
}

/** The full date and time, for `title`. */
export function formatFull(
  time: number,
  locale: string | undefined,
  timeZone: string | undefined,
): string {
  const format = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
  return plainSpaces(format.format(time));
}

const formats = new Map<string, Intl.RelativeTimeFormat>();

/** One formatter for each locale and style: every text on the page asks on every change. */
function relativeFormat(
  locale: string | undefined,
  style: RelativeTimeFormatStyle,
): Intl.RelativeTimeFormat {
  const key = `${locale} ${style}`;
  if (!formats.has(key)) {
    formats.set(key, new Intl.RelativeTimeFormat(locale, { numeric: "auto", style }));
  }
  return formats.get(key) as Intl.RelativeTimeFormat;
}

/** "38 minutes ago", "in 2 days", "yesterday", or past `absoluteAfter` the date. */
export function formatRelative(time: number, now: number, options: RelativeOptions): string {
  const { locale, timeZone, formatStyle, absoluteAfter } = options;
  const passed = now - time;
  const size = Math.abs(passed);
  if (size >= absoluteAfter) return formatDate(time, now, locale, timeZone);
  let unit: Intl.RelativeTimeFormatUnit = "second";
  let count = Math.floor(size / 1000);
  if (size >= DAY) {
    // Days are the calendar's: 30 hours ago may be two days ago.
    const days = Math.abs(dayNumber(now, timeZone) - dayNumber(time, timeZone));
    if (days < 7) [unit, count] = ["day", days];
    else if (days < 30) [unit, count] = ["week", Math.floor(days / 7)];
    else if (days < 365) [unit, count] = ["month", Math.max(1, Math.floor(days / 30))];
    else [unit, count] = ["year", Math.floor(days / 365)];
  } else if (size >= HOUR) [unit, count] = ["hour", Math.floor(size / HOUR)];
  else if (size >= MINUTE) [unit, count] = ["minute", Math.floor(size / MINUTE)];
  const format = relativeFormat(locale, formatStyle);
  // Not -0, which reads "in 0 seconds" in some engines.
  return plainSpaces(format.format(count && passed > 0 ? -count : count, unit));
}

/** When `formatRelative` next says something else. */
export function nextChange(time: number, now: number, options: RelativeOptions): number {
  const { timeZone, absoluteAfter } = options;
  const passed = now - time;
  const size = Math.abs(passed);
  if (size >= absoluteAfter) {
    // A date ahead turns relative as it comes near.
    return passed > 0 ? Number.POSITIVE_INFINITY : time - absoluteAfter + 1;
  }
  const step = size < MINUTE ? 1000 : size < HOUR ? MINUTE : size < DAY ? HOUR : 0;
  const count = step ? Math.floor(size / step) : 0;
  let next: number;
  if (!step) next = nextDayCheck(now, timeZone);
  // Ahead, the count drops as the time comes; at none left it waits to have passed by one.
  else if (passed >= 0) next = time + (count + 1) * step;
  else next = count ? time - count * step + 1 : time + step;
  if (passed >= 0) return Math.min(next, time + absoluteAfter);
  return next;
}
