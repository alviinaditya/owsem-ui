import { describe, expect, test } from "vitest";
import { chartArea, chartBar, chartLine, chartScale, chartSegments } from "./chart-scale";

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
