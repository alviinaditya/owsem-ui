// Generated from core/day.ts by scripts/build-tailwind.ts; do not edit.
// Calendar days in a time zone, for text such as "yesterday" and for grouping by day.

export const DAY = 86_400_000;

const formats = new Map<string, Intl.DateTimeFormat>();

function partsFormat(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? "";
  let format = formats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hourCycle: "h23",
    });
    formats.set(key, format);
  }
  return format;
}

/** The wall clock at `time` in the zone (the runtime's by default), as if it were UTC. */
export function wallTime(time: number, timeZone?: string | undefined): number {
  const parts: Record<string, number> = {};
  for (const { type, value } of partsFormat(timeZone).formatToParts(time)) {
    parts[type] = Number(value);
  }
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0, second = 0 } = parts;
  return Date.UTC(year, month - 1, day, hour, minute, second);
}

/** The calendar day of `time` in the zone, counted from 1 January 1970. */
export function dayNumber(time: number, timeZone?: string | undefined): number {
  return Math.floor(wallTime(time, timeZone) / DAY);
}

/** When the zone's next day starts, and never more than an hour ahead, for a clock change. */
export function nextDayCheck(time: number, timeZone?: string | undefined): number {
  const left = DAY - (((wallTime(time, timeZone) % DAY) + DAY) % DAY);
  return time + Math.min(left, 3_600_000);
}
