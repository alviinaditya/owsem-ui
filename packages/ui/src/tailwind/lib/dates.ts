// Generated from core/dates.ts by scripts/build-tailwind.ts; do not edit.
// Date math on local calendar days. A date is a Date at local midnight, and only its year, month,
// and day are ever read, so time zones and daylight saving time cannot shift a day.

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** 0 for Sunday to 6 for Saturday, as `Date.getDay`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** A day of the calendar; a day past the month's end rolls over, as `new Date` does. */
export const day = (year: number, month: number, date: number): Date => {
  const out = new Date(2000, 0, 1);
  out.setFullYear(year, month, date);
  return out;
};

export const startOfDay = (d: Date): Date => day(d.getFullYear(), d.getMonth(), d.getDate());

/** A number that orders days, and is equal for two dates on the same day. */
export const dayKey = (d: Date): number =>
  d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined): boolean =>
  !!a && !!b && dayKey(a) === dayKey(b);

export const sameMonth = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export const addDays = (d: Date, days: number): Date =>
  day(d.getFullYear(), d.getMonth(), d.getDate() + days);

export const startOfMonth = (d: Date): Date => day(d.getFullYear(), d.getMonth(), 1);

export const endOfMonth = (d: Date): Date => day(d.getFullYear(), d.getMonth() + 1, 0);

/** The same day of a month `months` away, or that month's last day when it is shorter. */
export const addMonths = (d: Date, months: number): Date => {
  const last = day(d.getFullYear(), d.getMonth() + months + 1, 0);
  return day(last.getFullYear(), last.getMonth(), Math.min(d.getDate(), last.getDate()));
};

/** Whole days from `a` to `b`, counted on the calendar, so a 23 or 25 hour day is one day. */
export const daysBetween = (a: Date, b: Date): number => {
  const utc = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((utc(b) - utc(a)) / 86_400_000);
};

export const startOfWeek = (d: Date, weekStartsOn: Weekday): Date =>
  addDays(d, -((d.getDay() - weekStartsOn + 7) % 7));

/** Six weeks from the week of the month's first day, so every month is as tall. */
export const monthWeeks = (month: Date, weekStartsOn: Weekday): Date[][] => {
  const first = startOfWeek(startOfMonth(month), weekStartsOn);
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, i) => addDays(first, week * 7 + i)),
  );
};

export const clampDay = (d: Date, min?: Date, max?: Date): Date => {
  if (min && dayKey(d) < dayKey(min)) return startOfDay(min);
  if (max && dayKey(d) > dayKey(max)) return startOfDay(max);
  return d;
};

/** The range's two ends in calendar order. */
export const orderRange = (a: Date, b: Date): { start: Date; end: Date } =>
  dayKey(a) <= dayKey(b) ? { start: a, end: b } : { start: b, end: a };

/** `YYYY-MM-DD`, from the local day. */
export const toISODate = (d: Date): string => {
  const pad = (n: number, width = 2) => String(n).padStart(width, "0");
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// For engines without Intl.Locale week info (Firefox): the regions that CLDR starts on Sunday.
// Every other region starts on Monday here.
const SUNDAY = new Set(
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(
    " ",
  ),
);

interface WeekInfo {
  firstDay: number;
}

/** The locale's first day of the week. */
export const weekStartOf = (locale: string): Weekday => {
  const info = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => WeekInfo;
    weekInfo?: WeekInfo;
  };
  const week = info.getWeekInfo?.() ?? info.weekInfo;
  // Intl counts 1 (Monday) to 7 (Sunday).
  if (week) return (week.firstDay % 7) as Weekday;
  return SUNDAY.has(info.maximize().region ?? "") ? 0 : 1;
};

/** Intl's thin and no-break spaces as plain ones: which it writes differs between a server's ICU
 * and a browser's, and React would see two texts. */
export const plainSpaces = (text: string): string => text.replace(/[\u00a0\u2009\u202f]/g, " ");
