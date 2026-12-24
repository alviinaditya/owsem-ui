import { describe, expect, onTestFinished, test } from "vitest";
import { render } from "vitest-browser-react";
import { Gantt, type GanttItem } from "./index";

const d = (month: number, date: number) => new Date(2027, month, date);
const ITEMS: GanttItem[] = [
  { id: "design", title: "Design review of the checkout flow", start: d(0, 4), end: d(0, 8) },
  { id: "build", title: "Build", start: d(0, 11), end: d(0, 22), dependsOn: ["design"] },
  { id: "launch", title: "Launch", start: d(0, 26), end: d(0, 26), milestone: true },
];

const slot = (name: string) => `[data-slot="${name}"]`;
const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const rect = (selector: string) => q(selector).getBoundingClientRect();
const bar = (id: string) => `${slot("gantt-bar")}[data-id="${id}"]`;
const dayPx = () => rect(slot("gantt-probe-box")).width / 100;

async function show(width: number, dir = "ltr", scale: "week" | "month" = "week") {
  await render(
    <div dir={dir} style={{ inlineSize: width }}>
      <Gantt.Root items={ITEMS} today={d(0, 12)} defaultScale={scale} aria-label="Roadmap" />
    </div>,
  );
  // Measured and drawn by React alone: the first draw animates nothing, so no frame is waited for.
  await expect.poll(() => document.querySelectorAll(`${slot("gantt-link")}`).length).toBe(1);
}

function zoom(size: string) {
  document.documentElement.style.fontSize = size;
  onTestFinished(() => {
    document.documentElement.style.fontSize = "";
  });
}

describe.each(["100%", "116%"])("Gantt at %s", (size) => {
  test.each(["ltr", "rtl"])("keeps rows, bars, and header in line %s", async (dir) => {
    zoom(size);
    await show(900, dir);
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(dayPx()).toBeCloseTo(2 * root, 0);
    for (const id of ["design", "build"]) {
      const row = rect(`${slot("gantt-row")}[data-id="${id}"]`);
      const own = rect(bar(id));
      expect(row.height).toBeCloseTo(2.5 * root, 0);
      expect(own.y + own.height / 2).toBeCloseTo(row.y + row.height / 2, -0.3);
    }
    // A bar starts on its day's column: under the tick of Jan 11.
    const tick = [...document.querySelectorAll<HTMLElement>(slot("gantt-tick"))].find(
      (el) => el.textContent === "11",
    ) as HTMLElement;
    const at = tick.getBoundingClientRect();
    const own = rect(bar("build"));
    expect(dir === "rtl" ? at.right - own.right : own.left - at.left).toBeCloseTo(1, 0);
    // The rows' column is at the start, and the header's cell is as wide.
    const side = rect(slot("gantt-row-header"));
    const chart = rect(slot("gantt-chart"));
    expect(side.width).toBeCloseTo(rect(slot("gantt-corner")).width, 0);
    expect(dir === "rtl" ? chart.right - side.right : side.left - chart.left).toBeCloseTo(0, 0);
    // The days fill the box.
    expect(rect(slot("gantt-axis")).width + side.width).toBeGreaterThanOrEqual(chart.width - 1);
  });

  test("scrolls inside its box on a phone, with a narrower column", async () => {
    zoom(size);
    await show(360);
    const chart = q(slot("gantt-chart"));
    expect(chart.getBoundingClientRect().width).toBe(360);
    expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
    expect(chart.scrollWidth).toBeGreaterThan(chart.clientWidth);
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(rect(slot("gantt-corner")).width).toBeCloseTo(8.5 * root, 0);
    // The column stays while the days scroll.
    const before = rect(slot("gantt-row-header")).left;
    chart.scrollLeft += 100;
    expect(rect(slot("gantt-row-header")).left).toBeCloseTo(before, 0);
  });

  test("draws a week a column in the month scale", async () => {
    zoom(size);
    await show(900, "ltr", "month");
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(rect(slot("gantt-tick")).width).toBeCloseTo(3.5 * root, 0);
    expect(rect(bar("design")).width).toBeCloseTo(5 * dayPx() - 2, 0);
  });
});
