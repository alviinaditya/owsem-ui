import { type ComponentProps, createRef, type ReactNode, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast, resolvedColor } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Chart, type ChartConfig } from "./index";

const root = document.documentElement;

const config: ChartConfig = { now: { label: "This week" }, last: { label: "Last week" } };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const data = DAYS.map((day, i) => ({ day, now: (i + 1) * 100, last: 700 - i * 100 }));

type RootProps = ComponentProps<typeof Chart.Root>;

function Sales({
  bars = false,
  width = 600,
  ...props
}: Partial<RootProps> & { bars?: boolean; width?: number }) {
  return (
    <div style={{ inlineSize: width }}>
      <Chart.Root data={data} x="day" config={config} aria-label="Daily sales" {...props}>
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis />
        {bars ? (
          <>
            <Chart.Bar series="now" />
            <Chart.Bar series="last" />
          </>
        ) : (
          <>
            <Chart.Area series="now" />
            <Chart.Line series="last" dashed />
          </>
        )}
        <Chart.Tooltip />
        <Chart.Legend />
      </Chart.Root>
    </div>
  );
}

const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const slot = (name: string) => `[data-slot="${name}"]`;
const surface = () => q<SVGSVGElement>(slot("chart-surface"));
const tooltip = () => document.querySelector(slot("chart-tooltip"));
const status = () => q('[role="status"]').textContent;
const path = (name: string) => q(`${slot(name)} path.ow-chart__stroke, ${slot(name)} path`);

/** Waits for the chart to be measured, drawn, and at rest. */
async function drawn() {
  await expect.poll(() => all(`${slot("chart-x-axis")} text`).length).toBeGreaterThan(0);
  await settle();
}

/** The point of the surface at a fraction of its width. */
const at = (fraction: number) => {
  const { width, height } = surface().getBoundingClientRect();
  return { position: { x: width * fraction, y: height / 2 } };
};

describe("Chart", () => {
  test("draws a named image with its axes, grid, marks, and legend, at the size of its box", async () => {
    await render(<Sales />);
    await drawn();
    const el = surface();
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Daily sales");
    expect(el.tabIndex).toBe(0);
    const box = el.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([600, 300]);
    expect(all(`${slot("chart-x-axis")} text`).map((text) => text.textContent)).toEqual(DAYS);
    expect(all(`${slot("chart-y-axis")} text`).map((text) => text.textContent)).toEqual([
      "0",
      "200",
      "400",
      "600",
      "800",
    ]);
    expect(all(`${slot("chart-grid")} line`)).toHaveLength(5);
    expect(all(`${slot("chart-legend-item")}`).map((b) => b.textContent)).toEqual([
      "This week",
      "Last week",
    ]);
    expect(all(slot("chart-swatch")).map((s) => s.dataset.kind)).toEqual(["area", "dashed"]);
    // Everything drawn is inside the box.
    for (const mark of all(`${slot("chart-area")} path, ${slot("chart-line")} path, text`)) {
      const inner = mark.getBoundingClientRect();
      expect(inner.left).toBeGreaterThanOrEqual(box.left - 0.5);
      expect(inner.right).toBeLessThanOrEqual(box.right + 0.5);
      expect(inner.bottom).toBeLessThanOrEqual(box.bottom + 1.5);
    }
  });

  test("takes its height from the root when it has one, under a legend", async () => {
    await render(<Sales style={{ blockSize: 400 }} />);
    await drawn();
    const legend = q(slot("chart-legend")).getBoundingClientRect().height;
    expect(surface().getBoundingClientRect().height).toBeCloseTo(400 - legend - 8, 0);
  });

  test("every part takes a className and a ref, and has a data-slot", async () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      grid: createRef<SVGGElement>(),
      x: createRef<SVGGElement>(),
      y: createRef<SVGGElement>(),
      area: createRef<SVGGElement>(),
      line: createRef<SVGGElement>(),
      bar: createRef<SVGGElement>(),
      tooltip: createRef<HTMLDivElement>(),
      legend: createRef<HTMLDivElement>(),
    };
    await render(
      <div style={{ inlineSize: 600 }}>
        <Chart.Root
          data={data}
          x="day"
          config={config}
          aria-label="x"
          ref={refs.root}
          className="a"
        >
          <Chart.Grid ref={refs.grid} className="a" />
          <Chart.XAxis ref={refs.x} className="a" />
          <Chart.YAxis ref={refs.y} className="a" />
          <Chart.Area series="now" ref={refs.area} className="a" />
          <Chart.Line series="last" ref={refs.line} className="a" />
          <Chart.Bar series="now" ref={refs.bar} className="a" />
          <Chart.Tooltip ref={refs.tooltip} className="a" />
          <Chart.Legend ref={refs.legend} className="a" />
        </Chart.Root>
      </div>,
    );
    await drawn();
    surface().focus();
    await userEvent.keyboard("{Home}");
    const slots = {
      root: "chart",
      grid: "chart-grid",
      x: "chart-x-axis",
      y: "chart-y-axis",
      area: "chart-area",
      line: "chart-line",
      bar: "chart-bar",
      tooltip: "chart-tooltip",
      legend: "chart-legend",
    };
    await expect.poll(tooltip).not.toBeNull();
    for (const [name, ref] of Object.entries(refs)) {
      const el = ref.current as Element;
      expect(el.getAttribute("data-slot"), name).toBe(slots[name as keyof typeof slots]);
      expect(el.classList.contains("a"), name).toBe(true);
    }
  });

  test("render replaces a part's element, and a series takes a color of its own", async () => {
    await render(
      <Sales
        render={<section />}
        config={{ now: { label: "Now", color: "rgb(255, 0, 0)" }, last: { label: "Last" } }}
      />,
    );
    await drawn();
    expect(q(slot("chart")).tagName).toBe("SECTION");
    expect(getComputedStyle(q(`${slot("chart-area")} .ow-chart__stroke`)).stroke).toBe(
      "rgb(255, 0, 0)",
    );
  });

  test("a hidden table holds the data, and table={false} leaves it out", async () => {
    const screen = await render(<Sales />);
    const table = screen.getByRole("table", { name: "Daily sales" });
    await expect.element(table).toBeInTheDocument();
    const rows = [...table.element().querySelectorAll("tr")].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );
    expect(rows[0]).toEqual(["Category", "This week", "Last week"]);
    expect(rows[1]).toEqual(["Mon", "100", "700"]);
    expect(rows).toHaveLength(8);
    expect(q(slot("chart-table")).getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await screen.rerender(<Sales table={false} />);
    expect(document.querySelector("table")).toBeNull();
  });

  test("formats categories and values, and a missing value is a gap", async () => {
    const rows = [
      { day: new Date(2026, 0, 1), now: 1500 },
      { day: new Date(2026, 0, 2), now: null },
      { day: new Date(2026, 0, 3), now: 2500 },
    ];
    await render(
      <Sales
        data={rows}
        config={{ now: { label: "Now" } }}
        locale="id-ID"
        formatValue={(value) => `Rp ${value}`}
      />,
    );
    await drawn();
    expect(all("tbody th").map((cell) => cell.textContent)).toEqual(["1 Jan", "2 Jan", "3 Jan"]);
    expect(all("tbody td").map((cell) => cell.textContent)).toEqual(["Rp 1500", "–", "Rp 2500"]);
    // Two lone points and no line across the gap.
    expect(all(`${slot("chart-area")} circle`)).toHaveLength(2);
    expect(all(`${slot("chart-area")} .ow-chart__stroke`)).toHaveLength(0);
  });
});

describe("Chart tooltip", () => {
  test("follows the pointer to the nearest position, and leaves with it", async () => {
    await render(<Sales />);
    await drawn();
    expect(tooltip()).toBeNull();
    await userEvent.hover(surface(), at(0.5));
    await expect.poll(() => tooltip()?.textContent).toBe("ThuThis week400Last week400");
    expect(all(slot("chart-dot"))).toHaveLength(2);
    await userEvent.hover(surface(), at(0.98));
    await expect.poll(() => tooltip()?.textContent).toContain("Sun");
    // Beside the line, on the side with room, and inside the chart.
    await expect
      .poll(() => (tooltip() as Element).getBoundingClientRect().right)
      .toBeLessThan(surface().getBoundingClientRect().right);
    // The pointer is not announced.
    expect(status()).toBe("");
    await userEvent.unhover(surface());
    await expect.poll(tooltip).toBeNull();
  });

  test("arrow keys, Home, End, and Escape read the chart and announce it", async () => {
    await render(<Sales />);
    await drawn();
    await userEvent.tab();
    expect(document.activeElement).toBe(surface());
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(status).toBe("Mon: This week 100, Last week 700");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowLeft}");
    await expect.poll(status).toContain("Tue");
    await userEvent.keyboard("{End}{ArrowRight}");
    await expect.poll(status).toContain("Sun");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    await expect.poll(status).toContain("Mon");
    await userEvent.keyboard("{Escape}");
    await expect.poll(tooltip).toBeNull();
    expect(status()).toBe("");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("Sun");
    await userEvent.tab();
    await expect.poll(tooltip).toBeNull();
  });

  test("Escape is kept for the tooltip while one shows, and passed on otherwise", async () => {
    const seen = vi.fn();
    await render(
      // biome-ignore lint/a11y/noStaticElementInteractions: stands in for a dialog
      <div onKeyDown={(event) => event.key === "Escape" && seen()}>
        <Sales />
      </div>,
    );
    await drawn();
    surface().focus();
    await userEvent.keyboard("{Home}{Escape}");
    expect(seen).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(seen).toHaveBeenCalledOnce();
  });

  test("content of your own gets the point", async () => {
    await render(
      <div style={{ inlineSize: 600 }}>
        <Chart.Root data={data} x="day" config={config} aria-label="x">
          <Chart.Line series="now" />
          <Chart.Tooltip>{(point) => `${String(point.x)}=${point.items[0]?.value}`}</Chart.Tooltip>
        </Chart.Root>
      </div>,
    );
    await expect.poll(() => all("circle, path").length).toBeGreaterThan(0);
    surface().focus();
    await userEvent.keyboard("{End}");
    await expect.poll(() => tooltip()?.textContent).toBe("Sun=700");
  });

  test("on bars it dims the others and draws no line", async () => {
    await render(<Sales bars />);
    await drawn();
    await userEvent.hover(surface(), at(0.5));
    await expect.poll(() => all(".ow-chart__column[data-dimmed]").length).toBe(12);
    expect(document.querySelector(slot("chart-cursor"))).toBeNull();
  });

  test("a tap shows it", async () => {
    await render(<Sales />);
    await drawn();
    const box = surface().getBoundingClientRect();
    const tap = (type: string) =>
      surface().dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerType: "touch",
          clientX: box.left + box.width / 2,
          clientY: box.top + 20,
        }),
      );
    tap("pointerdown");
    tap("pointerup");
    tap("pointerout");
    await expect.poll(() => tooltip()?.textContent).toContain("Thu");
    expect(document.activeElement).toBe(surface());
    surface().blur();
    await expect.poll(tooltip).toBeNull();
  });

  test("right to left mirrors the chart, and the arrows follow what is seen", async () => {
    await render(
      <div dir="rtl">
        <Sales />
      </div>,
    );
    await drawn();
    await expect.poll(() => q(slot("chart")).hasAttribute("data-rtl")).toBe(true);
    const texts = all(`${slot("chart-x-axis")} text`);
    expect(texts[0]?.getBoundingClientRect().left).toBeGreaterThan(
      texts[6]?.getBoundingClientRect().left ?? 0,
    );
    const y = q(`${slot("chart-y-axis")} text`).getBoundingClientRect();
    expect(y.left).toBeGreaterThan(surface().getBoundingClientRect().right - 60);
    surface().focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("Mon");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("Tue");
    await userEvent.hover(surface(), at(0.05));
    await expect.poll(() => tooltip()?.textContent).toContain("Sun");
  });
});

describe("Chart legend", () => {
  test("hides and shows a series, and the scale follows what is shown", async () => {
    const changed = vi.fn();
    const screen = await render(<Sales onHiddenSeriesChange={changed} />);
    await drawn();
    const last = screen.getByRole("button", { name: "Last week" });
    await expect.element(last).toHaveAttribute("aria-pressed", "true");
    await last.click();
    expect(changed).toHaveBeenLastCalledWith(["last"]);
    await expect.element(last).toHaveAttribute("aria-pressed", "false");
    expect(document.querySelector(slot("chart-line"))).toBeNull();
    surface().focus();
    await userEvent.keyboard("{Home}");
    await expect.poll(status).toBe("Mon: This week 100");
    // The table still has everything.
    expect(all("tbody td")).toHaveLength(14);
    await last.click();
    expect(changed).toHaveBeenLastCalledWith([]);
    await expect.poll(() => document.querySelector(slot("chart-line"))).not.toBeNull();
  });

  test("controlled by hiddenSeries, and hidden at first by defaultHiddenSeries", async () => {
    function Controlled() {
      const [hidden, setHidden] = useState<string[]>(["now"]);
      return <Sales hiddenSeries={hidden} onHiddenSeriesChange={setHidden} />;
    }
    const screen = await render(<Controlled />);
    await drawn();
    expect(document.querySelector(slot("chart-area"))).toBeNull();
    await screen.getByRole("button", { name: "This week" }).click();
    await expect.poll(() => document.querySelector(slot("chart-area"))).not.toBeNull();
    await screen.unmount();
    await render(<Sales defaultHiddenSeries={["last"]} />);
    await drawn();
    expect(document.querySelector(slot("chart-line"))).toBeNull();
  });

  test("bars of the series left take the room", async () => {
    const screen = await render(<Sales bars />);
    await drawn();
    const width = () => q(".ow-chart__column").getBoundingClientRect().width;
    const two = width();
    await screen.getByRole("button", { name: "Last week" }).click();
    await expect.poll(width).toBeGreaterThan(two);
  });
});

const pay: ChartConfig = {
  cash: { label: "Cash" },
  qris: { label: "QRIS" },
  card: { label: "Card" },
};
const paid = DAYS.map((day, i) => ({ day, cash: 100 + i * 10, qris: 200, card: 50 }));

function Stacked(props: Partial<RootProps>) {
  return (
    <div style={{ inlineSize: 600 }}>
      <Chart.Root data={paid} x="day" config={pay} aria-label="Sales" {...props}>
        <Chart.XAxis />
        <Chart.YAxis />
        <Chart.Bar series="cash" stack="pay" />
        <Chart.Bar series="qris" stack="pay" />
        <Chart.Bar series="card" stack="pay" />
        <Chart.Tooltip />
        <Chart.Legend />
      </Chart.Root>
    </div>
  );
}

/** The boxes of each series' bar at a position, in the order written. */
const segmentsAt = (index: number) =>
  all(slot("chart-bar")).map((series) =>
    series.querySelectorAll("path")[index]?.getBoundingClientRect(),
  );

const yTicks = (side = "") =>
  all(`${slot("chart-y-axis")}${side} text`).map((text) => text.textContent);

const SLOW = { timeout: 10_000 };

describe("Chart stacks", () => {
  test("bars of one stack share a column, the first at the baseline, up to the total", async () => {
    await render(<Stacked />);
    await drawn();
    const [cash, qris, card] = segmentsAt(6) as DOMRect[];
    expect(qris?.x).toBeCloseTo(cash?.x ?? 0, 1);
    expect(card?.x).toBeCloseTo(cash?.x ?? 0, 1);
    // A hairline between neighbors.
    expect((cash?.top ?? 0) - (qris?.bottom ?? 0)).toBeCloseTo(1, 1);
    expect((qris?.top ?? 0) - (card?.bottom ?? 0)).toBeCloseTo(1, 1);
    // 160 + 200 + 50 ends below the 500 tick, which a lone series would not reach.
    expect(yTicks().at(-1)).toBe("500");
    // Only the far end is round.
    const radii = all(slot("chart-bar")).map((series) =>
      /Q[\d.]+,([\d.]+) ([\d.]+),\1/.exec(series.querySelector("path")?.getAttribute("d") ?? ""),
    );
    const curve = (i: number) => Number(radii[i]?.[2]);
    const left = (i: number) =>
      Number(
        /^M([\d.]+)/.exec(all(`${slot("chart-bar")} path`)[i * 7]?.getAttribute("d") ?? "")?.[1],
      );
    expect(curve(0) - left(0)).toBe(0);
    expect(curve(1) - left(1)).toBe(0);
    expect(curve(2) - left(2)).toBe(4);
  });

  test("two stacks and a lone bar stand side by side", async () => {
    await render(
      <div style={{ inlineSize: 600 }}>
        <Chart.Root data={paid} x="day" config={pay} aria-label="Sales">
          <Chart.Bar series="cash" stack="a" />
          <Chart.Bar series="qris" stack="b" />
          <Chart.Bar series="card" stack="a" />
        </Chart.Root>
      </div>,
    );
    await expect.poll(() => all(".ow-chart__column").length).toBe(21);
    await settle();
    const [cash, qris, card] = segmentsAt(0) as DOMRect[];
    expect(card?.x).toBeCloseTo(cash?.x ?? 0, 1);
    expect(card?.bottom).toBeLessThan(cash?.top ?? 0);
    expect(qris?.left).toBeGreaterThan(cash?.right ?? 0);
  });

  test("a hidden series leaves the stack, which settles without growing again", async () => {
    const screen = await render(<Stacked />);
    await drawn();
    const layers = all(slot("chart-bar"));
    const top = () => layers[2]?.querySelector("path")?.getBoundingClientRect().bottom ?? 0;
    const before = top();
    const seen = new Set<number>();
    const observer = new MutationObserver(() => seen.add(top()));
    observer.observe(layers[2] as Element, { attributes: true, subtree: true });
    const qris = screen.getByRole("button", { name: "QRIS" });
    await qris.click();
    // The tween needs frames, which a busy machine is slow to draw.
    await expect.poll(() => layers[1]?.querySelectorAll("path").length, SLOW).toBe(0);
    await settle();
    // Still none once at rest: not a sliver of the hidden one.
    expect(layers[1]?.querySelectorAll("path")).toHaveLength(0);
    expect(seen.size).toBeGreaterThan(3);
    expect(top()).toBeGreaterThan(before);
    const [cash, , card] = segmentsAt(0) as DOMRect[];
    expect((cash?.top ?? 0) - (card?.bottom ?? 0)).toBeCloseTo(1, 1);
    await qris.click();
    await expect.poll(() => layers[1]?.querySelectorAll("path").length, SLOW).toBe(7);
    await expect.poll(() => Math.round(top()), SLOW).toBe(Math.round(before));
    observer.disconnect();
    // The same layers throughout, with no entry again.
    expect(all(slot("chart-bar"))).toEqual(layers);
    expect(
      layers.flatMap((layer) => layer.querySelector("g, path")?.getAnimations() ?? []),
    ).toEqual([]);
  });

  test("a series hidden at first takes no room at all", async () => {
    await render(<Stacked defaultHiddenSeries={["qris"]} />);
    await drawn();
    expect(all(slot("chart-bar"))[1]?.querySelectorAll("path")).toHaveLength(0);
  });

  test("the tooltip reads a stack from its top down, and the keys say each value", async () => {
    await render(<Stacked />);
    await drawn();
    surface().focus();
    await userEvent.keyboard("{Home}");
    await expect.poll(() => tooltip()?.textContent).toBe("MonCard50QRIS200Cash100");
    expect(status()).toBe("Mon: Cash 100, QRIS 200, Card 50");
  });
});

function TwoAxes(props: Partial<RootProps>) {
  return (
    <div style={{ inlineSize: 600 }}>
      <Chart.Root
        data={DAYS.map((day, i) => ({ day, money: (i + 1) * 1000, count: 10 + i }))}
        x="day"
        config={{ money: { label: "Revenue" }, count: { label: "Orders" } }}
        formatValue={(value, series) => (series === "money" ? `$${value}` : `${value}x`)}
        aria-label="Sales"
        {...props}
      >
        <Chart.Grid />
        <Chart.XAxis />
        <Chart.YAxis />
        <Chart.YAxis side="end" />
        <Chart.Bar series="money" />
        <Chart.Line series="count" axis="end" />
        <Chart.Tooltip />
        <Chart.Legend />
      </Chart.Root>
    </div>
  );
}

describe("Chart second axis", () => {
  const axis = (side: "start" | "end") =>
    q(
      side === "end"
        ? `${slot("chart-y-axis")}[data-side="end"]`
        : `${slot("chart-y-axis")}:not([data-side])`,
    ).getBoundingClientRect();

  for (const dir of ["ltr", "rtl"] as const) {
    test(`each side has its own ticks, on the same lines, off the marks (${dir})`, async () => {
      await render(
        <div dir={dir}>
          <TwoAxes />
        </div>,
      );
      await drawn();
      await expect.poll(() => yTicks('[data-side="end"]').length).toBeGreaterThan(0);
      await settle();
      expect(yTicks(":not([data-side])")).toEqual(["$0", "$2000", "$4000", "$6000", "$8000"]);
      expect(yTicks('[data-side="end"]')).toEqual(["0x", "5x", "10x", "15x", "20x"]);
      const [first, last] = [axis("start"), axis("end")];
      expect(first.left < last.left).toBe(dir === "ltr");
      const [left, right] = dir === "ltr" ? [first, last] : [last, first];
      for (const mark of all(`${slot("chart-bar")} path, ${slot("chart-line")} path`)) {
        const box = mark.getBoundingClientRect();
        expect(box.left).toBeGreaterThan(left.right);
        expect(box.right).toBeLessThan(right.left);
      }
      const box = surface().getBoundingClientRect();
      expect(right.right).toBeLessThanOrEqual(box.right + 0.5);
      expect(left.left).toBeGreaterThanOrEqual(box.left - 0.5);
    });
  }

  test("values are written per series, and the dot sits on the end axis' scale", async () => {
    await render(<TwoAxes />);
    await drawn();
    surface().focus();
    await userEvent.keyboard("{End}");
    await expect.poll(status).toBe("Sun: Revenue $7000, Orders 16x");
    await expect.poll(() => tooltip()?.textContent).toBe("SunRevenue$7000Orders16x");
    // 16 of 20 is four fifths of the way up the plot.
    const lines = all(`${slot("chart-grid")} line`).map((line) => Number(line.getAttribute("y1")));
    const [bottom, top] = [Math.max(...lines), Math.min(...lines)];
    const dot = Number(q(slot("chart-dot")).getAttribute("cy"));
    expect((bottom - dot) / (bottom - top)).toBeCloseTo(0.8, 1);
  });

  test("hiding an axis' only series keeps its ticks, and the plot its width", async () => {
    const screen = await render(<TwoAxes />);
    await drawn();
    const width = () => q(".ow-chart__column").getBoundingClientRect().width;
    const before = width();
    await screen.getByRole("button", { name: "Orders" }).click();
    expect(yTicks('[data-side="end"]')).toEqual(["0x", "5x", "10x", "15x", "20x"]);
    expect(width()).toBe(before);
  });

  test("at rest it costs nothing, after a stack and an axis change", async () => {
    const screen = await render(<Stacked />);
    await drawn();
    await screen.getByRole("button", { name: "QRIS" }).click();
    await settle();
    expect(await measureIdle(600)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

describe("Chart loading and empty", () => {
  test("loading draws a placeholder, keeps the data dimmed, and says so", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales loading loadingLabel="Memuat" />);
    const chart = q(slot("chart"));
    expect(chart.getAttribute("aria-busy")).toBe("true");
    expect(status()).toBe("Memuat");
    expect(document.querySelector(slot("chart-loading"))).not.toBeNull();
    await expect
      .poll(() => getComputedStyle(q(slot("chart-area")).parentElement as Element).opacity)
      .toBe("0.4");
    await userEvent.hover(surface(), at(0.5));
    surface().focus();
    await userEvent.keyboard("{Home}");
    expect(tooltip()).toBeNull();
    await screen.rerender(<Sales />);
    expect(chart.hasAttribute("aria-busy")).toBe(false);
    await expect.poll(() => document.querySelector(slot("chart-loading"))).toBeNull();
  });

  test("loading with no data yet shows only the placeholder", async () => {
    await render(<Sales data={[]} loading />);
    expect(document.querySelector(slot("chart-loading"))).not.toBeNull();
    expect(document.querySelector(slot("chart-empty"))).toBeNull();
    expect(document.querySelector("table")).toBeNull();
  });

  /** The parts of the placeholder, once the box is measured. */
  async function placeholder(children: ReactNode, rows: readonly object[] = []) {
    const screen = await render(
      <div style={{ inlineSize: 600 }}>
        <Chart.Root data={rows} x="day" config={config} loading aria-label="Daily sales">
          {children}
        </Chart.Root>
      </div>,
    );
    await settle({ ignore: ["ow-chart-pulse"] });
    const parts = () => ({
      columns: all(`${slot("chart-loading")} .ow-chart__ghost-column`).length,
      area: all(`${slot("chart-loading")} .ow-chart__ghost-area`).length,
      line: all(`${slot("chart-loading")} .ow-chart__ghost-line`).length,
      grid: all(`${slot("chart-loading")} .ow-chart__ghost-grid`).length,
    });
    return { screen, parts };
  }

  for (const [name, marks, shape] of [
    ["bars", <Chart.Bar key="b" series="now" />, { columns: 7, area: 0, line: 0 }],
    [
      "bars and a line",
      [<Chart.Bar key="b" series="now" />, <Chart.Line key="l" series="last" />],
      { columns: 7, area: 0, line: 1 },
    ],
    [
      "areas",
      [<Chart.Area key="a" series="now" />, <Chart.Line key="l" series="last" />],
      { columns: 0, area: 1, line: 1 },
    ],
    ["lines only", <Chart.Line key="l" series="now" />, { columns: 0, area: 0, line: 1 }],
  ] as const) {
    test(`the placeholder looks like ${name}`, async () => {
      const { parts } = await placeholder(marks);
      expect(parts()).toEqual({ ...shape, grid: 1 });
    });
  }

  test("over data, a line's placeholder is still a line, and an area's leaves it to the data", async () => {
    const { parts, screen } = await placeholder(<Chart.Line series="now" />, data);
    expect(parts()).toEqual({ columns: 0, area: 0, line: 1, grid: 0 });
    await screen.unmount();
    const area = await placeholder(<Chart.Area series="now" />, data);
    expect(area.parts()).toEqual({ columns: 0, area: 1, line: 0, grid: 0 });
  });

  test("the columns stand on the plot, spaced as bars are", async () => {
    await placeholder(<Chart.Bar series="now" />);
    const boxes = all(".ow-chart__ghost-column").map((el) => el.getBoundingClientRect());
    const plot = surface().getBoundingClientRect();
    for (const box of boxes) expect(box.bottom).toBeCloseTo(plot.bottom - 6, 0);
    const widths = boxes.map((box) => box.width);
    expect(Math.max(...widths)).toBeLessThanOrEqual(48);
    expect(new Set(boxes.map((box) => Math.round(box.height))).size).toBe(7);
  });

  const leaving = () => document.querySelector(`${slot("chart-loading")} [data-leaving]`);
  const gone = () => document.querySelector(slot("chart-loading"));
  const finish = (el: Element | null) => {
    for (const animation of el?.getAnimations() ?? []) animation.finish();
  };

  test("when loading ends the placeholder fades out over the marks, then goes", async () => {
    const screen = await render(<Sales data={[]} loading />);
    await settle({ ignore: ["ow-chart-pulse"] });
    await screen.rerender(<Sales />);
    // Still there as it was, over marks that are drawn already.
    expect(leaving()?.getAnimations()).toHaveLength(1);
    expect(all(".ow-chart__ghost-grid")).toHaveLength(1);
    expect(document.querySelector(slot("chart-area"))).not.toBeNull();
    expect(q(slot("chart-legend-item")).textContent).toBe("This week");
    expect(getComputedStyle(q(`${slot("chart-grid")} line`)).animationName).toBe("ow-chart-fade");
    expect(getComputedStyle(q(`${slot("chart-y-axis")} text`)).animationName).toBe("ow-chart-fade");
    finish(leaving());
    await expect.poll(gone).toBeNull();
    await settle();
    expect(await measureIdle(600)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("loading again during the fade shows the placeholder again", async () => {
    const screen = await render(<Sales loading />);
    await screen.rerender(<Sales />);
    const first = gone();
    expect(leaving()).not.toBeNull();
    await screen.rerender(<Sales loading />);
    expect(leaving()).toBeNull();
    await settle({ ignore: ["ow-chart-pulse"] });
    expect(gone()).toBe(first);
    expect(getComputedStyle(q(".ow-chart__ghost")).opacity).toBe("1");
  });

  test("data that waited dimmed eases back", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales loading />);
    const layer = () => q(slot("chart-area")).parentElement as Element;
    await expect.poll(() => getComputedStyle(layer()).opacity).toBe("0.4");
    await screen.rerender(<Sales />);
    expect(getComputedStyle(layer()).transitionDuration).toBe("0.2s");
    expect(layer().getAnimations()).toHaveLength(1);
    finish(layer());
    expect(getComputedStyle(layer()).opacity).toBe("1");
  });

  test("with less motion, or no animation, the placeholder goes at once", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const screen = await render(<Sales loading />);
    await screen.rerender(<Sales />);
    expect(gone()).toBeNull();
    await commands.setReducedMotion("no-preference");
    const style = document.head.appendChild(document.createElement("style"));
    style.textContent = ".ow-chart__ghost { animation: none !important; }";
    onTestFinished(() => style.remove());
    await screen.rerender(<Sales loading />);
    await screen.rerender(<Sales />);
    expect(gone()).toBeNull();
  });

  test("with no data it says so, and is not a stop for Tab", async () => {
    const screen = await render(<Sales data={[]} />);
    await expect.element(screen.getByText("No data yet")).toBeVisible();
    expect(surface().tabIndex).toBe(-1);
    await screen.rerender(<Sales data={[]} emptyLabel="Belum ada data" />);
    await expect.element(screen.getByText("Belum ada data")).toBeVisible();
  });
});

describe("Chart sizing and motion", () => {
  test("follows its box, and labels thin out rather than overlap", async () => {
    const month = Array.from({ length: 30 }, (_, i) => ({ day: `Nov ${i + 1}`, now: i, last: i }));
    const screen = await render(<Sales data={month} width={900} />);
    await drawn();
    const shown = () =>
      all(`${slot("chart-x-axis")} text`).filter((t) => t.getAttribute("visibility") === "visible");
    const overlaps = () => {
      const boxes = shown().map((t) => t.getBoundingClientRect());
      return boxes.filter((box, i) => i > 0 && box.left < (boxes[i - 1]?.right ?? 0) + 4).length;
    };
    const wide = shown().length;
    expect(overlaps()).toBe(0);
    expect(shown().at(-1)?.textContent).toBe("Nov 30");
    await screen.rerender(<Sales data={month} width={280} />);
    await expect.poll(() => surface().getBoundingClientRect().width).toBe(280);
    await expect.poll(() => shown().length).toBeLessThan(wide);
    expect(overlaps()).toBe(0);
    expect(shown().at(-1)?.textContent).toBe("Nov 30");
    expect(shown().length).toBeGreaterThan(1);
  });

  test("new data moves the marks there, without drawing them again", async () => {
    const screen = await render(<Sales />);
    await drawn();
    const line = path("chart-line");
    const before = line.getAttribute("d");
    const layer = line.closest("svg") as Element;
    const next = data.map((row) => ({ ...row, last: row.last / 2 }));
    const seen = new Set<string | null>();
    const observer = new MutationObserver(() => seen.add(line.getAttribute("d")));
    observer.observe(line, { attributes: true, attributeFilter: ["d"] });
    await screen.rerender(<Sales data={next} />);
    await expect.poll(() => seen.size).toBeGreaterThan(3);
    await settle();
    observer.disconnect();
    expect(line.getAttribute("d")).not.toBe(before);
    // The same element, with no entry again.
    expect(path("chart-line")).toBe(line);
    expect(layer.getAnimations()).toHaveLength(0);
  });

  test("with less motion, marks take new values at once and only fade in", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const screen = await render(<Sales bars />);
    await expect.poll(() => all(".ow-chart__column").length).toBeGreaterThan(0);
    expect(getComputedStyle(q(slot("chart-bar"))).animationName).toBe("ow-chart-fade");
    await settle();
    const column = q(".ow-chart__column");
    const before = column.getBoundingClientRect().height;
    await screen.rerender(
      <Sales bars data={data.map((r, i) => ({ ...r, now: i ? r.now : 700 }))} />,
    );
    expect(column.getBoundingClientRect().height).toBeGreaterThan(before * 2);
  });

  test("at rest it costs nothing", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales data={data.map((r) => ({ ...r, now: r.now * 2 }))} />);
    await settle();
    surface().focus();
    await userEvent.keyboard("{End}");
    await settle();
    expect(await measureIdle(600)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

describe("Chart accessibility and theming", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing, and every series is 3:1 on the page and a panel (${theme})`, async () => {
      root.dataset.theme = theme;
      onTestFinished(() => {
        delete root.dataset.theme;
      });
      const five = Object.fromEntries(
        [1, 2, 3, 4, 5].map((i) => [`s${i}`, { label: `Series ${i}` }]),
      );
      const rows = [{ day: "Mon", s1: 1, s2: 2, s3: 3, s4: 4, s5: 5 }];
      await render(
        <main style={{ background: "var(--ow-bg)", inlineSize: 600 }}>
          <Chart.Root data={rows} x="day" config={five} aria-label="Sales">
            <Chart.XAxis />
            <Chart.YAxis />
            {Object.keys(five).map((key) => (
              <Chart.Bar key={key} series={key} />
            ))}
            <Chart.Legend />
          </Chart.Root>
        </main>,
      );
      await drawn();
      const fills = all(".ow-chart__column").map((el) => getComputedStyle(el).fill);
      expect(new Set(fills).size).toBe(5);
      for (const surfaceColor of ["var(--ow-bg)", "var(--ow-panel)"]) {
        const under = composite(resolvedColor(surfaceColor));
        for (const fill of fills) {
          expect(contrast(composite(fill), under), fill).toBeGreaterThanOrEqual(3);
        }
      }
      expect((await axeReport(document.body)).violations).toEqual([]);
    });
  }

  test("forced colors draw the series in system colors", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    await commands.setForcedColors("active");
    await render(<Sales config={{ now: { label: "a", color: "red" }, last: { label: "b" } }} />);
    await drawn();
    const stroke = getComputedStyle(q(`${slot("chart-area")} .ow-chart__stroke`)).stroke;
    expect(stroke).not.toBe("rgb(255, 0, 0)");
    const [a, b] = all(slot("chart-swatch"));
    expect(getComputedStyle(a as Element).backgroundColor).toBe(stroke);
    expect(b).toBeDefined();
  });

  test("the server renders the frame, the table, and the legend without warnings", () => {
    const errors = vi.spyOn(console, "error");
    onTestFinished(() => errors.mockRestore());
    const html = renderToString(<Sales />);
    expect(errors).not.toHaveBeenCalled();
    expect(html).toContain('role="img"');
    expect(html).toContain("<table>");
    expect(html).toContain("Last week");
  });
});
