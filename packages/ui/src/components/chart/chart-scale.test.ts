import { describe, expect, test } from "vitest";
import type { ChartMark } from "./chart-context";
import { chartMarks } from "./chart-marks";
import {
  chartArea,
  chartBar,
  chartLine,
  chartScale,
  chartSegments,
  chartStack,
} from "./chart-scale";

describe("Chart scales", () => {
  test("ticks are round steps of 1, 2, or 5 that hold every value and zero", () => {
    expect(chartScale([3, 47], 4)).toEqual({ min: 0, max: 60, ticks: [0, 20, 40, 60] });
    expect(chartScale([1_250_000, 4_900_000], 4).ticks).toEqual([
      0, 2_000_000, 4_000_000, 6_000_000,
    ]);
    expect(chartScale([0.12, 0.31], 4).ticks).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
    expect(chartScale([7], 5).ticks).toEqual([0, 2, 4, 6, 8]);
  });

  test("values below zero are held too", () => {
    expect(chartScale([-30, 80], 4).ticks).toEqual([-50, 0, 50, 100]);
  });

  test("no values, or only zeros, still make a scale", () => {
    expect(chartScale([], 2).ticks).toEqual([0, 0.5, 1]);
    expect(chartScale([0, null], 2).ticks).toEqual([0, 0.5, 1]);
  });
});

describe("Chart stacks", () => {
  const one = (values: (number | null)[], hidden = false) => ({ values, hidden });

  test("values pile up from zero, those below it pile down, and each far end is rounded", () => {
    const [a, b, c] = chartStack([one([10, -5, 4]), one([20, -10, -3]), one([5, 8, null])]);
    expect(a).toMatchObject({ base: [0, 0, 0], end: [10, -5, 4] });
    expect(b).toMatchObject({ base: [10, -5, 0], end: [30, -15, -3] });
    expect(c).toMatchObject({ base: [30, 0, 4], end: [35, 8, 4] });
    expect([a?.outer[0], b?.outer[0], c?.outer[0]]).toEqual([false, false, true]);
    expect([a?.outer[1], b?.outer[1], c?.outer[1]]).toEqual([false, true, true]);
    // A gap leaves the one before it at the end.
    expect([a?.outer[2], b?.outer[2], c?.outer[2]]).toEqual([true, true, undefined]);
  });

  test("a hidden series takes no room, where it would grow from", () => {
    const [a, b] = chartStack([one([10, -10]), one([20, -20], true)]);
    expect(b).toMatchObject({ base: [10, -10], end: [10, -10] });
    expect(a?.outer).toEqual([true, true]);
  });

  const values: Record<string, number[]> = { cash: [30], qris: [50], card: [40], count: [7] };
  const bar = (series: string, stack?: string, axis: ChartMark["axis"] = "start") =>
    [series, { series, kind: "bar", dashed: false, axis, stack }] as const;
  const marks = (hidden: string[], ...list: (readonly [string, ChartMark])[]) =>
    chartMarks(
      ["cash", "qris", "card", "count"],
      new Map(list),
      (key) => values[key] ?? [],
      new Set(hidden),
    );

  test("a stack holds its total, in the order its bars are written, beside the other bars", () => {
    const made = marks([], bar("qris", "pay"), bar("cash", "pay"), bar("card"));
    expect(made.segments.get("qris")).toMatchObject({ base: [0], end: [50] });
    expect(made.segments.get("cash")).toMatchObject({ base: [50], end: [80] });
    expect(made.segments.has("card")).toBe(false);
    expect(made.columns).toEqual(["stack:start:pay", "series:card"]);
    expect(Math.max(...(made.domain("start") as number[]))).toBe(80);
  });

  test("a hidden series leaves the total, and a stack's column goes with its last", () => {
    const list = [bar("cash", "pay"), bar("qris", "pay"), bar("card", "other")] as const;
    expect(Math.max(...(marks(["qris"], ...list).domain("start") as number[]))).toBe(40);
    expect(marks(["cash", "qris"], ...list).columns).toEqual(["stack:start:other"]);
  });

  test("each axis holds its own series, and keeps its range with all of them hidden", () => {
    const end = ["count", { series: "count", kind: "line", dashed: false, axis: "end" }] as const;
    const made = marks(["card"], bar("cash"), [end[0], { ...end[1], stack: undefined }]);
    expect(made.domain("end")).toEqual([7]);
    expect(made.domain("start")).toEqual([30, 50]);
    expect(marks(["count"], [end[0], { ...end[1], stack: undefined }]).domain("end")).toEqual([7]);
  });

  test("the end axis takes the start's count of intervals, so its ticks sit on the grid", () => {
    expect(chartScale([92], 5, 4).ticks).toEqual([0, 25, 50, 75, 100]);
    expect(chartScale([5_400_000], 5, 3).ticks).toEqual([0, 2e6, 4e6, 6e6]);
    expect(chartScale([9], 5, 4).ticks).toEqual([0, 5, 10, 15, 20]);
    // Below zero the two cannot share their lines, so it keeps round ticks of its own.
    expect(chartScale([-30, 80], 4, 3).ticks).toEqual([-50, 0, 50, 100]);
  });

  test("a segment's corners can be square", () => {
    expect(chartBar(0, 20, 100, 50, 0)).toBe("M0,100V50Q0,50 0,50H20Q20,50 20,50V100Z");
  });
});

describe("Chart paths", () => {
  test("a gap splits the line", () => {
    expect(chartSegments([0, 10, 20, 30], [1, null, 3, 4])).toEqual([
      [[0, 1]],
      [
        [20, 3],
        [30, 4],
      ],
    ]);
  });

  test("a smooth line never passes above or below the values it joins", () => {
    const points = [
      [0, 100],
      [10, 100],
      [20, 0],
      [30, 90],
      [40, 95],
    ] as const;
    const d = chartLine(points, "smooth");
    const curves = d.split("C").slice(1);
    expect(curves).toHaveLength(4);
    curves.forEach((curve, i) => {
      const [, y1 = 0, , y2 = 0] = curve.split(/[ ,]/).map(Number);
      const ends = [points[i]?.[1] ?? 0, points[i + 1]?.[1] ?? 0];
      for (const y of [y1, y2]) {
        expect(y).toBeGreaterThanOrEqual(Math.min(...ends));
        expect(y).toBeLessThanOrEqual(Math.max(...ends));
      }
    });
  });

  test("linear lines, areas, and bars", () => {
    const points = [
      [0, 5],
      [10, 2],
    ] as const;
    expect(chartLine(points, "linear")).toBe("M0,5L10,2");
    expect(chartArea(points, "linear", 20)).toBe("M0,5L10,2L10,20L0,20Z");
    expect(chartLine([], "smooth")).toBe("");
    expect(chartBar(0, 20, 100, 50)).toBe("M0,100V54Q0,50 4,50H16Q20,50 20,54V100Z");
    // Below zero the rounded end points down; a bar thinner than the corner keeps its shape.
    expect(chartBar(0, 20, 50, 100)).toBe("M0,50V96Q0,100 4,100H16Q20,100 20,96V50Z");
    expect(chartBar(0, 20, 100, 98)).toBe("M0,100V100Q0,98 2,98H18Q20,98 20,100V100Z");
  });
});
