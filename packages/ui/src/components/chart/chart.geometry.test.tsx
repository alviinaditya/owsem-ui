import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { settle } from "../../../test/raf-counter.ts";
import { Chart } from "./index";

const data = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
  day,
  cash: 100 + i * 10,
  qris: 200 + i * 10,
}));

const all = (selector: string) => [...document.querySelectorAll(selector)];

// Points at the middle of a group of bars. A pointer, not the arrow keys: Firefox may not pass the
// keys to the test's frame.
async function pointAt(index: number) {
  const surface = document.querySelector('[data-slot="chart-surface"]');
  if (!surface) throw new Error("no surface");
  const box = surface.getBoundingClientRect();
  const bars = all('[data-slot="chart-bar"]').map((series) =>
    series.querySelectorAll("path")[index]?.getBoundingClientRect(),
  );
  const left = Math.min(...bars.map((bar) => bar?.left ?? Number.NaN));
  const right = Math.max(...bars.map((bar) => bar?.right ?? Number.NaN));
  await userEvent.hover(surface, {
    position: { x: (left + right) / 2 - box.left, y: box.height / 2 },
  });
}

describe("Chart geometry", () => {
  for (const dir of ["ltr", "rtl"] as const) {
    test(`the tooltip stands beside the group of bars it reads (${dir})`, async () => {
      await render(
        <div dir={dir} style={{ inlineSize: 600 }}>
          <Chart.Root
            data={data}
            x="day"
            config={{ cash: { label: "Cash" }, qris: { label: "QRIS" } }}
            aria-label="Sales"
          >
            <Chart.YAxis />
            <Chart.Bar series="cash" />
            <Chart.Bar series="qris" />
            <Chart.Tooltip />
          </Chart.Root>
        </div>,
      );
      await expect.poll(() => all(".ow-chart__column").length).toBe(14);
      await settle();
      // A middle position, then the last, where the card changes sides.
      for (const index of [3, 6]) {
        await pointAt(index);
        await expect
          .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent)
          .toContain(data[index]?.day);
        await settle();
        const card = document.querySelector('[data-slot="chart-tooltip"]')?.getBoundingClientRect();
        if (!card) throw new Error("no tooltip");
        const bars = all('[data-slot="chart-bar"]').map((series) =>
          series.querySelectorAll("path")[index]?.getBoundingClientRect(),
        );
        expect(bars).toHaveLength(2);
        for (const bar of bars) {
          if (!bar) throw new Error("no bar");
          expect(card.right <= bar.left || card.left >= bar.right, `position ${index}`).toBe(true);
        }
      }
    });
  }

  for (const dir of ["ltr", "rtl"] as const) {
    test(`a phone's stacks and two axes keep the card off the column it reads (${dir})`, async () => {
      await render(
        <div dir={dir} style={{ inlineSize: 334 }}>
          <Chart.Root
            data={data.map((row) => ({ ...row, count: row.cash / 2 }))}
            x="day"
            config={{
              cash: { label: "Cash" },
              qris: { label: "QRIS" },
              count: { label: "Orders" },
            }}
            aria-label="Sales"
          >
            <Chart.YAxis />
            <Chart.YAxis side="end" />
            <Chart.Bar series="cash" stack="pay" />
            <Chart.Bar series="qris" stack="pay" />
            <Chart.Line series="count" axis="end" />
            <Chart.Tooltip />
          </Chart.Root>
        </div>,
      );
      await expect.poll(() => all(".ow-chart__column").length).toBe(14);
      await settle();
      const chart = document.querySelector('[data-slot="chart"]')?.getBoundingClientRect();
      if (!chart) throw new Error("no chart");
      for (const [index, row] of data.entries()) {
        await pointAt(index);
        await expect
          .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent)
          .toContain(row.day);
        await settle();
        const card = document.querySelector('[data-slot="chart-tooltip"]')?.getBoundingClientRect();
        if (!card) throw new Error("no tooltip");
        expect(card.left, `left at ${index}`).toBeGreaterThanOrEqual(chart.left - 0.5);
        expect(card.right, `right at ${index}`).toBeLessThanOrEqual(chart.right + 0.5);
        for (const series of all('[data-slot="chart-bar"]')) {
          const bar = series.querySelectorAll("path")[index]?.getBoundingClientRect();
          if (!bar) throw new Error("no bar");
          expect(card.right <= bar.left || card.left >= bar.right, `over bar ${index}`).toBe(true);
        }
        const inner = document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement;
        expect(inner.scrollWidth, `content at ${index}`).toBeLessThanOrEqual(inner.clientWidth);
      }
    });
  }

  for (const dir of ["ltr", "rtl"] as const) {
    test(`a phone's chart keeps the card inside and off the bars it reads (${dir})`, async () => {
      // Rupiah without cents, as a till shows it.
      const money = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
      });
      await render(
        <div dir={dir} style={{ inlineSize: 334 }}>
          <Chart.Root
            data={data.map((row) => ({ ...row, cash: row.cash * 9000, qris: row.qris * 9000 }))}
            x="day"
            config={{ cash: { label: "Cash" }, qris: { label: "QRIS" } }}
            formatValue={money.format}
            aria-label="Sales"
          >
            <Chart.YAxis format={String} />
            <Chart.Bar series="cash" />
            <Chart.Bar series="qris" />
            <Chart.Tooltip />
          </Chart.Root>
        </div>,
      );
      await expect.poll(() => all(".ow-chart__column").length).toBe(14);
      await settle();
      const chart = document.querySelector('[data-slot="chart"]')?.getBoundingClientRect();
      if (!chart) throw new Error("no chart");
      for (const [index, row] of data.entries()) {
        await pointAt(index);
        await expect
          .poll(() => document.querySelector('[data-slot="chart-tooltip"]')?.textContent)
          .toContain(row.day);
        await settle();
        const card = document.querySelector('[data-slot="chart-tooltip"]')?.getBoundingClientRect();
        if (!card) throw new Error("no tooltip");
        expect(card.left, `left at ${index}`).toBeGreaterThanOrEqual(chart.left - 0.5);
        expect(card.right, `right at ${index}`).toBeLessThanOrEqual(chart.right + 0.5);
        for (const series of all('[data-slot="chart-bar"]')) {
          const bar = series.querySelectorAll("path")[index]?.getBoundingClientRect();
          if (!bar) throw new Error("no bar");
          expect(card.right <= bar.left || card.left >= bar.right, `over bar ${index}`).toBe(true);
        }
        // Nothing in the card is cut off by the narrower box.
        const inner = document.querySelector('[data-slot="chart-tooltip"]') as HTMLElement;
        expect(inner.scrollWidth, `content at ${index}`).toBeLessThanOrEqual(inner.clientWidth);
      }
    });
  }
});
