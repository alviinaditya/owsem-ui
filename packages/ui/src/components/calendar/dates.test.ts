import { describe, expect, test } from "vitest";
import {
  addDays,
  addMonths,
  day,
  daysBetween,
  endOfMonth,
  monthWeeks,
  orderRange,
  sameDay,
  startOfWeek,
  toISODate,
  weekStartOf,
} from "./dates";

const iso = (d: Date) => toISODate(d);

describe("date math on local days", () => {
  test("adding days crosses months and years", () => {
    expect(iso(addDays(day(2026, 11, 31), 1))).toBe("2027-01-01");
    expect(iso(addDays(day(2027, 0, 1), -1))).toBe("2026-12-31");
  });

  test("adding months keeps the day, or the shorter month's last", () => {
    expect(iso(addMonths(day(2026, 0, 31), 1))).toBe("2026-02-28");
    expect(iso(addMonths(day(2028, 0, 31), 1))).toBe("2028-02-29");
    expect(iso(addMonths(day(2028, 1, 29), 12))).toBe("2029-02-28");
    expect(iso(addMonths(day(2026, 2, 15), -3))).toBe("2025-12-15");
  });

  test("leap years", () => {
    expect(iso(endOfMonth(day(2028, 1, 1)))).toBe("2028-02-29");
    expect(iso(endOfMonth(day(2100, 1, 1)))).toBe("2100-02-28");
    expect(iso(endOfMonth(day(2000, 1, 1)))).toBe("2000-02-29");
  });

  test("days across a daylight saving change count as one each", () => {
    // Every day of a year, whatever the machine's zone: each step is exactly one calendar day.
    let d = day(2026, 0, 1);
    for (let i = 0; i < 365; i++) {
      const next = addDays(d, 1);
      expect(daysBetween(d, next)).toBe(1);
      expect(sameDay(d, next)).toBe(false);
      d = next;
    }
    expect(iso(d)).toBe("2027-01-01");
    expect(sameDay(new Date(2026, 2, 29, 23, 30), new Date(2026, 2, 29))).toBe(true);
  });

  test("the week starts where asked, and a month is always six weeks", () => {
    // 1 December 2026 is a Tuesday.
    expect(iso(startOfWeek(day(2026, 11, 1), 0))).toBe("2026-11-29");
    expect(iso(startOfWeek(day(2026, 11, 1), 1))).toBe("2026-11-30");
    expect(iso(startOfWeek(day(2026, 11, 1), 2))).toBe("2026-12-01");
    const weeks = monthWeeks(day(2026, 11, 1), 1);
    expect(weeks).toHaveLength(6);
    expect(weeks.flat()).toHaveLength(42);
    expect(iso(weeks[0]?.[0] as Date)).toBe("2026-11-30");
    expect(iso(weeks[5]?.[6] as Date)).toBe("2027-01-10");
  });

  test("a range is ordered, whichever end came first", () => {
    const a = day(2026, 11, 22);
    const b = day(2026, 11, 1);
    expect(orderRange(a, b)).toEqual({ start: b, end: a });
    expect(orderRange(b, a)).toEqual({ start: b, end: a });
  });

  test("ISO dates come from the local day", () => {
    expect(toISODate(new Date(2026, 0, 2, 0, 0))).toBe("2026-01-02");
    expect(toISODate(new Date(2026, 0, 2, 23, 59))).toBe("2026-01-02");
  });

  test("the locale's first day of the week", () => {
    expect(weekStartOf("en-US")).toBe(0);
    expect(weekStartOf("id-ID")).toBe(0);
    expect(weekStartOf("en-GB")).toBe(1);
    expect(weekStartOf("de-DE")).toBe(1);
  });
});
