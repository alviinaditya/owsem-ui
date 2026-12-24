import { describe, expect, test } from "vitest";
import { dayDate, dayNumber, linkPath, monthSegments, shownDays } from "./gantt-scale";

const d = (month: number, date: number) => new Date(2027, month, date);
const items = [{ id: "a", start: d(0, 13), end: d(0, 20) }];
const base = { items, range: undefined, today: null, scale: "week", weekStartsOn: 1 } as const;

describe("Gantt scale", () => {
  test("shows whole weeks around the items, and more after them in the month scale", () => {
    const week = shownDays(base);
    expect(dayDate(week.first)).toEqual(d(0, 4));
    expect(dayDate(week.first + week.count - 1)).toEqual(d(1, 7));
    const month = shownDays({ ...base, scale: "month" });
    expect(month.count % 7).toBe(0);
    expect(month.count).toBeGreaterThan(week.count);
    // At least as many days as the box holds, in whole weeks.
    expect(shownDays({ ...base, least: 60 }).count).toBe(63);
  });

  test("takes a range as given, widened to weeks only in the month scale", () => {
    const range = { start: d(0, 6), end: d(0, 14) };
    expect(shownDays({ ...base, range })).toEqual({ first: dayNumber(d(0, 6)), count: 9 });
    expect(shownDays({ ...base, range, scale: "month" })).toEqual({
      first: dayNumber(d(0, 4)),
      count: 14,
    });
  });

  test("has nothing to show without items and today", () => {
    expect(shownDays({ ...base, items: [] }).count).toBe(0);
  });

  test("cuts the days into months", () => {
    const segments = monthSegments({ first: dayNumber(d(0, 30)), count: 33 });
    expect(segments.map(({ at, days }) => [at, days])).toEqual([
      [0, 2],
      [2, 28],
      [30, 3],
    ]);
  });

  test("routes a connector out, down, and in; doubling back when the item starts early", () => {
    expect(linkPath([0, 20], [100, 60], 40)).toBe(
      "M0 20L5 20Q10 20 10 25L10 54Q10 60 16 60L100 60",
    );
    const back = linkPath([100, 20], [50, 60], 40);
    expect(back.startsWith("M100 20L105 20")).toBe(true);
    expect(back).toContain("40 46");
    expect(back.endsWith("L50 60")).toBe(true);
    expect(linkPath([0, 20], [100, 20], 40)).toBe("M0 20L100 20");
  });
});
