import { describe, expect, test } from "vitest";
import { pieAt, pieShares, pieSlice, pieValue } from "./pie-chart-arc";

const base = { radius: 100, hole: 0, gap: 4, corner: 6 };
/** Every number in a path. */
const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("pie values and shares", () => {
  test("only a finite number of zero or more is part of a whole", () => {
    expect([0, 5, -1, Number.NaN, Infinity, "5", null, undefined].map(pieValue)).toEqual([
      0,
      5,
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  test("shares are of the total, and all nothing is nothing", () => {
    expect(pieShares([1, 3])).toEqual([0.25, 0.75]);
    expect(pieShares([1, null, 0, 1])).toEqual([0.5, 0, 0, 0.5]);
    expect(pieShares([5])).toEqual([1]);
    expect(pieShares([0, null])).toEqual([0, 0]);
    expect(pieShares([])).toEqual([]);
  });
});

describe("pie slice paths", () => {
  test("a whole turn is a disc, or a ring", () => {
    const disc = pieSlice({ ...base, from: 0, to: 1 });
    expect(disc.match(/M/g)).toHaveLength(1);
    expect(pieSlice({ ...base, from: 0, to: 1, hole: 60 }).match(/M/g)).toHaveLength(2);
  });

  test("a slice stays inside its radius, rounded when it has room", () => {
    for (const hole of [0, 64]) {
      const d = pieSlice({ ...base, hole, from: 0.1, to: 0.4 });
      expect(d.startsWith("M")).toBe(true);
      expect(d.endsWith("Z")).toBe(true);
      expect(d).toContain("A6,6");
      expect(d).not.toContain("NaN");
    }
  });

  test("a slice too thin to round stays a clean wedge, and a sliver still has a shape", () => {
    for (const hole of [0, 64]) {
      for (const size of [0.01, 0.002, 0.0006]) {
        const d = pieSlice({ ...base, hole, from: 0, to: size });
        expect(d, `${hole} ${size}`).not.toContain("NaN");
        expect(Math.max(...numbers(d).map(Math.abs))).toBeLessThanOrEqual(100);
      }
      expect(pieSlice({ ...base, hole, from: 0, to: 0.002 })).toContain("A0,0");
    }
  });

  test("a slice of nearly the whole turn takes the long arcs", () => {
    const d = pieSlice({ ...base, hole: 64, from: 0, to: 0.95 });
    expect(d).toContain("A100,100 0 1 1");
    expect(d).toContain("A64,64 0 1 0");
    expect(pieSlice({ ...base, from: 0, to: 0.95 })).not.toContain("NaN");
  });
});

describe("pie hit testing", () => {
  const shares = [0.25, 0, 0.75];

  test("finds the slice clockwise from 12 o'clock", () => {
    expect(pieAt(10, -10, shares, 100, 0)).toBe(0);
    expect(pieAt(10, 10, shares, 100, 0)).toBe(2);
    expect(pieAt(-10, -10, shares, 100, 0)).toBe(2);
  });

  test("outside the pie, in the hole, and with nothing shown there is none", () => {
    expect(pieAt(80, -80, shares, 100, 0)).toBeUndefined();
    expect(pieAt(10, -10, shares, 100, 60)).toBeUndefined();
    expect(pieAt(10, -10, [0, 0], 100, 0)).toBeUndefined();
  });
});
