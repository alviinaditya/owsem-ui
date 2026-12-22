// Generated from components/date-range-picker by scripts/build-tailwind.ts; do not edit.
import {
  addDays,
  addMonths,
  type DateRange,
  endOfMonth,
  startOfDay,
  startOfMonth,
} from "../calendar/dates";

export interface DateRangePreset {
  label: string;
  /** The range, or a function read when it is shown, so "today" stays today. */
  range: DateRange | (() => DateRange);
}

export type DateRangePresetKey =
  | "today"
  | "yesterday"
  | "last7Days"
  | "last30Days"
  | "thisMonth"
  | "lastMonth";

const ENGLISH: Record<DateRangePresetKey, string> = {
  today: "Today",
  yesterday: "Yesterday",
  last7Days: "Last 7 days",
  last30Days: "Last 30 days",
  thisMonth: "This month",
  lastMonth: "Last month",
};

const RANGES: Record<DateRangePresetKey, (today: Date) => DateRange> = {
  today: (today) => ({ start: today, end: today }),
  yesterday: (today) => ({ start: addDays(today, -1), end: addDays(today, -1) }),
  // The last days count today.
  last7Days: (today) => ({ start: addDays(today, -6), end: today }),
  last30Days: (today) => ({ start: addDays(today, -29), end: today }),
  // This month so far.
  thisMonth: (today) => ({ start: startOfMonth(today), end: today }),
  lastMonth: (today) => {
    const month = addMonths(startOfMonth(today), -1);
    return { start: month, end: endOfMonth(month) };
  },
};

/**
 * The common presets of a report: today, yesterday, the last 7 and 30 days, this month to today,
 * and last month. `labels` renames them; `now` sets the day they count from.
 */
export function dateRangePresets(
  labels: Partial<Record<DateRangePresetKey, string>> = {},
  now: () => Date = () => new Date(),
): DateRangePreset[] {
  return (Object.keys(RANGES) as DateRangePresetKey[]).map((key) => ({
    label: labels[key] ?? ENGLISH[key],
    range: () => RANGES[key](startOfDay(now())),
  }));
}
