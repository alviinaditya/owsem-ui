import { describe, expect, onTestFinished, test } from "vitest";
import { render } from "vitest-browser-react";
import { day } from "./dates";
import { Calendar } from "./index";

const RANGE = { start: day(2026, 11, 8), end: day(2026, 11, 17) };
const rect = (el: Element) => el.getBoundingClientRect();

describe("Calendar geometry", () => {
  test("days are 32, 40, and 48px, and the header buttons as tall", async () => {
    for (const [size, side] of [
      ["sm", 32],
      ["md", 40],
      ["lg", 48],
    ] as const) {
      const screen = await render(<Calendar.Root size={size} defaultMonth={RANGE.start} />);
      const found = screen.container.querySelector("[data-slot=calendar-day]") as Element;
      expect(rect(found).width).toBeCloseTo(side, 0);
      expect(rect(found).height).toBeCloseTo(side, 0);
      const nav = screen.container.querySelector("[data-slot=calendar-next]") as Element;
      expect(rect(nav).height).toBeCloseTo(side, 0);
      const root = screen.container.querySelector("[data-slot=calendar]") as Element;
      expect(rect(root).width).toBeCloseTo(side * 7, 0);
      await screen.unmount();
    }
  });

  test("six weeks keep every month as tall", async () => {
    const heights = [];
    for (const month of [day(2026, 1, 1), day(2026, 2, 1), day(2026, 7, 1)]) {
      const screen = await render(<Calendar.Root defaultMonth={month} />);
      heights.push(rect(screen.container.querySelector("[data-slot=calendar]") as Element).height);
      await screen.unmount();
    }
    expect(new Set(heights).size).toBe(1);
  });

  test("a range's band meets its pills without a gap, both ways of reading", async () => {
    for (const dir of ["ltr", "rtl"]) {
      document.documentElement.dir = dir;
      onTestFinished(() => document.documentElement.removeAttribute("dir"));
      const screen = await render(<Calendar.Root mode="range" defaultValue={RANGE} />);
      const cells = [...screen.container.querySelectorAll("[data-band]")];
      expect(cells.map((c) => c.getAttribute("data-band"))).toEqual([
        "start",
        ...Array(8).fill("middle"),
        "end",
      ]);
      // Cells of a week touch, so the band is continuous.
      const [a, b] = cells.slice(1, 3).map(rect) as [DOMRect, DOMRect];
      const gap = dir === "rtl" ? a.left - b.right : b.left - a.right;
      expect(Math.abs(gap)).toBeLessThan(0.1);
      const half = getComputedStyle(cells[0] as Element, "::before");
      expect(Number.parseFloat(half.width)).toBeCloseTo(20, 0);
      await screen.unmount();
    }
  });

  test("two months sit side by side, and stack in a narrow box", async () => {
    const screen = await render(<Calendar.Root numberOfMonths={2} defaultMonth={RANGE.start} />);
    const months = () =>
      [...screen.container.querySelectorAll("[data-slot=calendar-month]")].map(rect);
    expect(months()[0]?.top).toBe(months()[1]?.top);
    screen.container.style.width = "300px";
    expect((months()[1]?.top ?? 0) > (months()[0]?.bottom ?? 0)).toBe(true);
    // The buttons stay at the month's edges.
    const at = (slot: string) =>
      rect(screen.container.querySelector(`[data-slot=${slot}]`) as Element);
    expect(at("calendar-previous").left).toBeCloseTo(months()[0]?.left ?? 0, 0);
    expect(at("calendar-next").right).toBeCloseTo(months()[0]?.right ?? 0, 0);
  });
});
