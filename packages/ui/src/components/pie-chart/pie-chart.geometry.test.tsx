import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { settle } from "../../../test/raf-counter.ts";
import { PieChart } from "./index";

const data = [
  { method: "cash", total: 4_200_000 },
  { method: "qris", total: 3_100_000 },
  { method: "debit", total: 1_900_000 },
  { method: "transfer", total: 800_000 },
];
const config = {
  cash: { label: "Cash" },
  qris: { label: "QRIS" },
  debit: { label: "Debit card" },
  transfer: { label: "Bank transfer" },
};
// Rupiah without cents, as a till shows it.
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const q = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string) => [...document.querySelectorAll(selector)];
const box = (selector: string) => q(selector).getBoundingClientRect();

/** Points at the middle of the slice. A pointer, not the arrow keys: Firefox may not pass them. */
async function pointAt(index: number, rtl: boolean) {
  const surface = q('[data-slot="pie-chart-surface"]');
  const { left, top, width, height } = surface.getBoundingClientRect();
  const total = data.reduce((sum, row) => sum + row.total, 0);
  const before = data.slice(0, index).reduce((sum, row) => sum + row.total, 0);
  const angle = ((before + (data[index]?.total ?? 0) / 2) / total) * Math.PI * 2;
  const radius = (Math.min(width, height) / 2 - 6) * 0.82;
  const x = width / 2 + radius * Math.sin(angle) * (rtl ? -1 : 1);
  const y = height / 2 - radius * Math.cos(angle);
  await userEvent.hover(surface, { position: { x, y } });
  return { x: left + x, y: top + y };
}

describe("Pie Chart geometry", () => {
  for (const [width, dir] of [
    [320, "ltr"],
    [320, "rtl"],
    [240, "ltr"],
  ] as const) {
    test(`the card stays inside and off the point it reads (${width}px, ${dir})`, async () => {
      await render(
        <div dir={dir} style={{ inlineSize: width }}>
          <PieChart.Root
            data={data}
            name="method"
            value="total"
            config={config}
            variant="donut"
            formatValue={money.format}
            aria-label="Sales"
          >
            <PieChart.Pie />
            <PieChart.Center>{money.format(10_000_000)}</PieChart.Center>
            <PieChart.Tooltip />
            <PieChart.Legend />
          </PieChart.Root>
        </div>,
      );
      await expect.poll(() => all('[data-slot="pie-chart-slice"]').length).toBe(4);
      await settle();
      const area = box('[data-slot="pie-chart-surface"]');
      // The pie sits in the middle of the surface, above the legend.
      expect(area.width).toBe(area.height);
      for (const [index, row] of data.entries()) {
        const point = await pointAt(index, dir === "rtl");
        await expect
          .poll(() => document.querySelector('[data-slot="pie-chart-tooltip"]')?.textContent)
          .toContain(config[row.method as keyof typeof config].label);
        await settle();
        await expect
          .poll(
            () => {
              const card = box('[data-slot="pie-chart-tooltip"]');
              const inside =
                card.left >= area.left - 0.5 &&
                card.right <= area.right + 0.5 &&
                card.top >= area.top - 0.5 &&
                card.bottom <= area.bottom + 0.5;
              const covers =
                point.x >= card.left &&
                point.x <= card.right &&
                point.y >= card.top &&
                point.y <= card.bottom;
              return inside && !covers;
            },
            { message: `slice ${index}` },
          )
          .toBe(true);
        const card = q('[data-slot="pie-chart-tooltip"]');
        expect(card.scrollWidth, `content at ${index}`).toBeLessThanOrEqual(card.clientWidth);
      }
      // Nothing widens the chart.
      const chart = q('[data-slot="pie-chart"]');
      expect(chart.scrollWidth).toBeLessThanOrEqual(chart.clientWidth);
      // The legend wraps inside the chart.
      const outer = chart.getBoundingClientRect();
      for (const item of all('[data-slot="pie-chart-legend-item"]')) {
        const rect = item.getBoundingClientRect();
        expect(rect.left).toBeGreaterThanOrEqual(outer.left - 0.5);
        expect(rect.right).toBeLessThanOrEqual(outer.right + 0.5);
      }
      // The total stays within the hole's width.
      const center = box('[data-slot="pie-chart-center"]');
      expect(center.width).toBeLessThanOrEqual((area.width / 2 - 6) * 0.64 * 1.8 + 1);
    });
  }
});
