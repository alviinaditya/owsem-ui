import { type ComponentProps, createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast, resolvedColor } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { PieChart, type PieChartConfig } from "./index";

const root = document.documentElement;

const config: PieChartConfig = {
  cash: { label: "Cash" },
  qris: { label: "QRIS" },
  card: { label: "Card" },
};
// 50%, 30%, 20%.
const data = [
  { method: "cash", total: 500 },
  { method: "qris", total: 300 },
  { method: "card", total: 200 },
];

type RootProps = ComponentProps<typeof PieChart.Root>;

function Sales({ width = 300, ...props }: Partial<RootProps> & { width?: number }) {
  return (
    <div style={{ inlineSize: width }}>
      <PieChart.Root
        data={data}
        name="method"
        value="total"
        config={config}
        aria-label="Sales by method"
        {...props}
      />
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
const surface = () => q<SVGSVGElement>(slot("pie-chart-surface"));
const slices = () => all(slot("pie-chart-slice"));
const tooltip = () => document.querySelector(slot("pie-chart-tooltip"));
const status = () => q('[role="status"]').textContent;
const active = () => q(`${slot("pie-chart-slice")}[data-active]`).getAttribute("data-name");

/** Waits for the pie to be measured, drawn, and at rest. */
async function drawn(count = 3) {
  await expect.poll(() => slices().length).toBe(count);
  await settle();
}

/** The point of the surface `turn` of the way clockwise from 12, `reach` of the way out. */
const at = (turn: number, reach = 0.8) => {
  const { width, height } = surface().getBoundingClientRect();
  const radius = (Math.min(width, height) / 2 - 6) * reach;
  return {
    position: {
      x: width / 2 + radius * Math.sin(turn * Math.PI * 2),
      y: height / 2 - radius * Math.cos(turn * Math.PI * 2),
    },
  };
};

describe("Pie Chart", () => {
  test("draws a named image with a pie, a legend with percents, at the size of its box", async () => {
    await render(<Sales />);
    await drawn();
    const el = surface();
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Sales by method");
    expect(el.tabIndex).toBe(0);
    const box = el.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([300, 300]);
    expect(all(slot("pie-chart-legend-item")).map((b) => b.textContent)).toEqual([
      "Cash50%",
      "QRIS30%",
      "Card20%",
    ]);
    for (const slice of slices()) {
      const inner = slice.getBoundingClientRect();
      expect(inner.left).toBeGreaterThanOrEqual(box.left);
      expect(inner.right).toBeLessThanOrEqual(box.right);
      expect(inner.top).toBeGreaterThanOrEqual(box.top);
      expect(inner.bottom).toBeLessThanOrEqual(box.bottom);
    }
    // The first slice starts at 12 o'clock and runs clockwise: half of it is the right side.
    const first = (slices()[0] as Element).getBoundingClientRect();
    expect(first.left).toBeGreaterThanOrEqual(box.left + box.width / 2);
  });

  test("is no wider than 20rem unless told otherwise, and takes the root's height", async () => {
    const screen = await render(<Sales width={600} />);
    await drawn();
    expect(surface().getBoundingClientRect().width).toBe(320);
    await screen.rerender(<Sales width={600} style={{ blockSize: 200, maxInlineSize: "none" }} />);
    const legend = q(slot("pie-chart-legend")).getBoundingClientRect().height;
    await expect
      .poll(() => surface().getBoundingClientRect().height)
      .toBeCloseTo(200 - legend - 8, 0);
    expect(surface().getBoundingClientRect().width).toBe(600);
  });

  test("zero and negative values get no slice, and a lone value is a whole disc", async () => {
    await render(
      <Sales
        data={[
          { method: "cash", total: 500 },
          { method: "qris", total: 0 },
          { method: "card", total: -20 },
          { method: "other", total: "7" },
        ]}
      />,
    );
    await drawn(1);
    expect(slices()[0]?.getAttribute("d")?.match(/M/g)).toHaveLength(1);
    expect(all(slot("pie-chart-legend-item")).map((b) => b.textContent)).toEqual([
      "Cash100%",
      "QRIS0%",
      "Card0%",
      "other0%",
    ]);
    expect(all("tbody td").map((cell) => cell.textContent)).toEqual([
      "500",
      "100%",
      "0",
      "0%",
      "–",
      "–",
      "–",
      "–",
    ]);
  });

  test("a hidden table holds the data, and table={false} leaves it out", async () => {
    const screen = await render(<Sales />);
    const table = screen.getByRole("table", { name: "Sales by method" });
    await expect.element(table).toBeInTheDocument();
    const rows = [...table.element().querySelectorAll("tr")].map((row) =>
      [...row.children].map((cell) => cell.textContent),
    );
    expect(rows).toEqual([
      ["Category", "Value", "Share"],
      ["Cash", "500", "50%"],
      ["QRIS", "300", "30%"],
      ["Card", "200", "20%"],
    ]);
    expect(q(slot("pie-chart-table")).getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await screen.rerender(<Sales table={false} />);
    expect(document.querySelector("table")).toBeNull();
  });

  test("every part takes a className and a ref, and has a data-slot", async () => {
    const refs = {
      "pie-chart": createRef<HTMLDivElement>(),
      "pie-chart-pie": createRef<SVGGElement>(),
      "pie-chart-center": createRef<HTMLDivElement>(),
      "pie-chart-tooltip": createRef<HTMLDivElement>(),
      "pie-chart-legend": createRef<HTMLDivElement>(),
    };
    await render(
      <Sales variant="donut" ref={refs["pie-chart"]} className="a">
        <PieChart.Pie ref={refs["pie-chart-pie"]} className="a" />
        <PieChart.Center ref={refs["pie-chart-center"]} className="a">
          1,000
        </PieChart.Center>
        <PieChart.Tooltip ref={refs["pie-chart-tooltip"]} className="a" />
        <PieChart.Legend ref={refs["pie-chart-legend"]} className="a" />
      </Sales>,
    );
    await drawn();
    surface().focus();
    await userEvent.keyboard("{Home}");
    await expect.poll(tooltip).not.toBeNull();
    for (const [name, ref] of Object.entries(refs)) {
      const el = ref.current as Element;
      expect(el.getAttribute("data-slot"), name).toBe(name);
      expect(el.classList.contains("a"), name).toBe(true);
    }
  });

  test("render replaces a part's element, and a slice takes a color of its own", async () => {
    await render(
      <Sales
        render={<section />}
        config={{ ...config, qris: { label: "QRIS", color: "rgb(255, 0, 0)" } }}
      />,
    );
    await drawn();
    expect(q(slot("pie-chart")).tagName).toBe("SECTION");
    expect(getComputedStyle(slices()[1] as Element).fill).toBe("rgb(255, 0, 0)");
    const swatch = all(slot("pie-chart-swatch"))[1] as Element;
    expect(getComputedStyle(swatch).backgroundColor).toBe("rgb(255, 0, 0)");
  });

  test("a slice keeps its color when the data's order changes", async () => {
    const screen = await render(<Sales />);
    await drawn();
    const fill = () =>
      getComputedStyle(q(`${slot("pie-chart-slice")}[data-name="card"]`) as Element).fill;
    const before = fill();
    await screen.rerender(<Sales data={[...data].reverse()} />);
    await expect.poll(() => slices()[0]?.getAttribute("data-name")).toBe("card");
    expect(fill()).toBe(before);
  });

  test("a donut's middle holds the Center; a pie draws none", async () => {
    const center = <PieChart.Center>Rp 1.000</PieChart.Center>;
    const screen = await render(
      <Sales variant="donut">
        <PieChart.Pie />
        {center}
      </Sales>,
    );
    await drawn();
    const box = q(slot("pie-chart-center")).getBoundingClientRect();
    const area = surface().getBoundingClientRect();
    expect(box.left + box.width / 2).toBeCloseTo(area.left + area.width / 2, 0);
    expect(box.top + box.height / 2).toBeCloseTo(area.top + area.height / 2, 0);
    // Only what is written is drawn.
    expect(document.querySelector(slot("pie-chart-legend"))).toBeNull();
    await screen.rerender(
      <Sales>
        <PieChart.Pie />
        {center}
      </Sales>,
    );
    expect(document.querySelector(slot("pie-chart-center"))).toBeNull();
  });
});

describe("Pie Chart tooltip", () => {
  test("follows the pointer from slice to slice, and leaves with it", async () => {
    await render(<Sales />);
    await drawn();
    expect(tooltip()).toBeNull();
    await userEvent.hover(surface(), at(0.25));
    await expect.poll(() => tooltip()?.textContent).toBe("Cash50050%");
    expect(active()).toBe("cash");
    expect(all(`${slot("pie-chart-slice")}[data-dimmed]`)).toHaveLength(2);
    await userEvent.hover(surface(), at(0.65));
    await expect.poll(() => tooltip()?.textContent).toBe("QRIS30030%");
    // The pointer is not announced.
    expect(status()).toBe("");
    await userEvent.unhover(surface());
    await expect.poll(tooltip).toBeNull();
  });

  test("a donut's hole and the corners read nothing", async () => {
    await render(<Sales variant="donut" />);
    await drawn();
    await userEvent.hover(surface(), at(0.25));
    await expect.poll(tooltip).not.toBeNull();
    await userEvent.hover(surface(), at(0.25, 0.3));
    await expect.poll(tooltip).toBeNull();
    await userEvent.hover(surface(), { position: { x: 4, y: 4 } });
    expect(tooltip()).toBeNull();
  });

  test("arrow keys, Home, End, and Escape read the slices and announce them", async () => {
    await render(<Sales />);
    await drawn();
    await userEvent.tab();
    expect(document.activeElement).toBe(surface());
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(status).toBe("Cash: 500, 50%");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowLeft}");
    await expect.poll(status).toContain("QRIS");
    await userEvent.keyboard("{End}{ArrowRight}");
    await expect.poll(status).toContain("Card");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    await expect.poll(status).toContain("Cash");
    await userEvent.keyboard("{Escape}");
    await expect.poll(tooltip).toBeNull();
    expect(status()).toBe("");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("Card");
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
      <Sales>
        <PieChart.Pie />
        <PieChart.Tooltip>
          {(point) => `${point.name}=${point.value}/${point.share}`}
        </PieChart.Tooltip>
      </Sales>,
    );
    await drawn();
    surface().focus();
    await userEvent.keyboard("{End}");
    await expect.poll(() => tooltip()?.textContent).toBe("card=200/0.2");
  });

  test("a tap shows it", async () => {
    await render(<Sales />);
    await drawn();
    const box = surface().getBoundingClientRect();
    const { x, y } = at(0.25).position;
    const tap = (type: string) =>
      surface().dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerType: "touch",
          clientX: box.left + x,
          clientY: box.top + y,
        }),
      );
    tap("pointerdown");
    tap("pointerup");
    tap("pointerout");
    await expect.poll(() => tooltip()?.textContent).toContain("Cash");
    expect(document.activeElement).toBe(surface());
    surface().blur();
    await expect.poll(tooltip).toBeNull();
  });

  test("right to left runs counterclockwise, and the arrows follow what is seen", async () => {
    await render(
      <div dir="rtl">
        <Sales />
      </div>,
    );
    await drawn();
    await expect.poll(() => q(slot("pie-chart")).hasAttribute("data-rtl")).toBe(true);
    const box = surface().getBoundingClientRect();
    const first = () => (slices()[0] as Element).getBoundingClientRect();
    await expect.poll(() => first().right).toBeLessThanOrEqual(box.left + box.width / 2);
    surface().focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("Cash");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toContain("QRIS");
    // The left side is the first half.
    await userEvent.hover(surface(), at(0.75));
    await expect.poll(() => tooltip()?.textContent).toContain("Cash");
  });
});

describe("Pie Chart legend", () => {
  test("hides and shows a slice; the rest close the gap", async () => {
    const changed = vi.fn();
    const screen = await render(<Sales onHiddenSlicesChange={changed} />);
    await drawn();
    const cash = screen.getByRole("button", { name: /Cash/ });
    await expect.element(cash).toHaveAttribute("aria-pressed", "true");
    await cash.click();
    expect(changed).toHaveBeenLastCalledWith(["cash"]);
    await expect.element(cash).toHaveAttribute("aria-pressed", "false");
    await drawn(2);
    expect(all(slot("pie-chart-legend-item")).map((b) => b.textContent)).toEqual([
      "Cash",
      "QRIS60%",
      "Card40%",
    ]);
    surface().focus();
    await userEvent.keyboard("{Home}");
    await expect.poll(status).toBe("QRIS: 300, 60%");
    // The table still has everything.
    expect(all("tbody td")).toHaveLength(6);
    await cash.click();
    expect(changed).toHaveBeenLastCalledWith([]);
    await drawn(3);
  });

  test("every slice hidden leaves a faint shape, with nothing to read", async () => {
    await render(<Sales defaultHiddenSlices={["cash", "qris", "card"]} />);
    await expect.poll(() => document.querySelector(slot("pie-chart-hollow"))).not.toBeNull();
    expect(slices()).toHaveLength(0);
    surface().focus();
    await userEvent.keyboard("{Home}");
    expect(tooltip()).toBeNull();
    expect(document.querySelector(slot("pie-chart-empty"))).toBeNull();
  });

  test("is controlled by hiddenSlices, and percent={false} names the slices only", async () => {
    function Controlled() {
      const [hidden, setHidden] = useState<string[]>(["cash"]);
      return (
        <Sales hiddenSlices={hidden} onHiddenSlicesChange={setHidden}>
          <PieChart.Pie />
          <PieChart.Legend percent={false} aria-label="Methods" />
        </Sales>
      );
    }
    const screen = await render(<Controlled />);
    await drawn(2);
    await expect.element(screen.getByRole("group", { name: "Methods" })).toBeVisible();
    await screen.getByRole("button", { name: "Cash" }).click();
    await drawn(3);
    expect(document.querySelector(slot("pie-chart-percent"))).toBeNull();
  });
});

describe("Pie Chart loading and empty", () => {
  test("loading draws a placeholder, keeps the data dimmed, and says so", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales loading loadingLabel="Memuat" />);
    const chart = q(slot("pie-chart"));
    expect(chart.getAttribute("aria-busy")).toBe("true");
    expect(status()).toBe("Memuat");
    expect(document.querySelector(slot("pie-chart-loading"))).not.toBeNull();
    await expect.poll(() => getComputedStyle(q("svg.ow-pie-chart__layer")).opacity).toBe("0.4");
    await userEvent.hover(surface(), at(0.25));
    surface().focus();
    await userEvent.keyboard("{Home}");
    expect(tooltip()).toBeNull();
    await screen.rerender(<Sales />);
    expect(chart.hasAttribute("aria-busy")).toBe(false);
    await expect.poll(() => document.querySelector(slot("pie-chart-loading"))).toBeNull();
  });

  test("loading with no data yet shows only the placeholder, then sweeps the slices in", async () => {
    const screen = await render(<Sales data={[]} loading />);
    expect(document.querySelector(slot("pie-chart-loading"))).not.toBeNull();
    expect(document.querySelector(slot("pie-chart-empty"))).toBeNull();
    expect(document.querySelector("table")).toBeNull();
    await screen.rerender(<Sales />);
    await drawn();
  });

  const leaving = () => document.querySelector(`${slot("pie-chart-loading")} [data-leaving]`);
  const gone = () => document.querySelector(slot("pie-chart-loading"));
  const finish = (el: Element | null) => {
    for (const animation of el?.getAnimations() ?? []) animation.finish();
  };

  test("when loading ends the placeholder fades out over the slices, then goes", async () => {
    const screen = await render(<Sales data={[]} loading />);
    await screen.rerender(<Sales />);
    expect(leaving()?.getAnimations()).toHaveLength(1);
    await expect.poll(() => slices().length).toBe(3);
    expect(getComputedStyle(q(slot("pie-chart-legend-item"))).animationName).toBe(
      "ow-pie-chart-fade",
    );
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
    await settle({ ignore: ["ow-pie-chart-pulse"] });
    expect(gone()).toBe(first);
    expect(getComputedStyle(q(`${slot("pie-chart-loading")} circle`)).opacity).toBe("1");
  });

  test("data that waited dimmed eases back", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales loading />);
    const layer = () => q("svg.ow-pie-chart__layer");
    await expect.poll(() => getComputedStyle(layer()).opacity).toBe("0.4");
    await screen.rerender(<Sales />);
    expect(layer().getAnimations()).toHaveLength(1);
    finish(layer());
    expect(getComputedStyle(layer()).opacity).toBe("1");
  });

  test("with less motion the placeholder goes at once", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const screen = await render(<Sales data={[]} loading />);
    await screen.rerender(<Sales />);
    expect(gone()).toBeNull();
    await expect.poll(() => slices().length).toBe(3);
    expect(getComputedStyle(slices()[0] as Element).animationName).toBe("ow-pie-chart-fade");
  });

  test("with no value above zero it says so, and is not a stop for Tab", async () => {
    const screen = await render(<Sales data={[]} />);
    await expect.element(screen.getByText("No data yet")).toBeVisible();
    expect(surface().tabIndex).toBe(-1);
    await screen.rerender(
      <Sales data={[{ method: "cash", total: 0 }]} emptyLabel="Belum ada data" />,
    );
    await expect.element(screen.getByText("Belum ada data")).toBeVisible();
    expect(slices()).toHaveLength(0);
  });
});

describe("Pie Chart sizing and motion", () => {
  test("follows its box", async () => {
    const screen = await render(<Sales />);
    await drawn();
    const width = () => (slices()[0] as Element).getBoundingClientRect().height;
    const before = width();
    await screen.rerender(<Sales width={160} />);
    await expect.poll(() => surface().getBoundingClientRect().width).toBe(160);
    await expect.poll(width).toBeLessThan(before * 0.6);
  });

  /** Every outline a slice takes while `change` settles. */
  async function outlines(change: () => Promise<unknown>) {
    const slice = slices()[0] as Element;
    const seen = new Set<string | null>();
    const observer = new MutationObserver(() => seen.add(slice.getAttribute("d")));
    observer.observe(slice, { attributes: true, attributeFilter: ["d"] });
    await change();
    await settle();
    observer.disconnect();
    return { slice, seen };
  }

  test("new data turns the slices there, without drawing them again", async () => {
    const screen = await render(<Sales />);
    await drawn();
    const { slice, seen } = await outlines(async () => {
      await screen.rerender(<Sales data={[{ method: "cash", total: 100 }, ...data.slice(1)]} />);
    });
    expect(seen.size).toBeGreaterThan(3);
    expect(slices()[0]).toBe(slice);
  });

  const sweeps = () => document.querySelector(".ow-pie-chart__sweep")?.getAnimations() ?? [];

  test("slices are final from the first frame, and CSS uncovers them", async () => {
    const paths = new Set<string | null>();
    const observer = new MutationObserver(() => {
      for (const slice of slices()) paths.add(slice.getAttribute("d"));
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    onTestFinished(() => observer.disconnect());
    await render(<Sales />);
    await expect.poll(() => slices().length).toBe(3);
    const [sweep] = sweeps() as CSSAnimation[];
    expect(sweep?.animationName).toBe("ow-pie-chart-sweep");
    for (const animation of document.getAnimations()) animation.finish();
    await settle();
    expect(paths.size).toBe(3);
    expect(sweeps()).toHaveLength(0);
    expect(await measureIdle(600)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("right to left the mask is mirrored with the slices, so it sweeps the other way", async () => {
    await render(
      <div dir="rtl">
        <Sales />
      </div>,
    );
    await expect.poll(() => q(slot("pie-chart")).hasAttribute("data-rtl")).toBe(true);
    const pie = q(slot("pie-chart-pie"));
    expect(pie.getAttribute("transform")).toBe("scale(-1 1)");
    expect(pie.querySelector(".ow-pie-chart__sweep")).not.toBeNull();
    expect(pie.querySelector("g[mask]")?.children).toHaveLength(3);
  });

  test("with less motion, slices take new angles at once and only fade in", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const screen = await render(<Sales />);
    await expect.poll(() => slices().length).toBe(3);
    expect(getComputedStyle(slices()[0] as Element).animationName).toBe("ow-pie-chart-fade");
    expect(sweeps()).toHaveLength(0);
    await settle();
    const { seen } = await outlines(async () => {
      await screen.rerender(<Sales data={[{ method: "cash", total: 100 }, ...data.slice(1)]} />);
    });
    expect(seen.size).toBe(1);
    await userEvent.hover(surface(), at(0.1));
    await expect.poll(tooltip).not.toBeNull();
    await settle();
    expect(getComputedStyle(slices()[0] as Element).transform).toBe("none");
  });

  test("at rest it costs nothing", async () => {
    const screen = await render(<Sales />);
    await drawn();
    await screen.rerender(<Sales data={data.map((r, i) => ({ ...r, total: 100 + i }))} />);
    await settle();
    surface().focus();
    await userEvent.keyboard("{End}");
    await settle();
    expect(await measureIdle(600)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

describe("Pie Chart accessibility and theming", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`axe finds nothing, and every slice is 3:1 on the page and a panel (${theme})`, async () => {
      root.dataset.theme = theme;
      onTestFinished(() => {
        delete root.dataset.theme;
      });
      const five = [1, 2, 3, 4, 5].map((i) => ({ method: `s${i}`, total: i }));
      await render(
        <main style={{ background: "var(--ow-bg)", color: "var(--ow-fg)", inlineSize: 320 }}>
          <Sales data={five} config={{}} variant="donut" />
        </main>,
      );
      await drawn(5);
      const fills = slices().map((el) => getComputedStyle(el).fill);
      expect(new Set(fills).size).toBe(5);
      for (const surfaceColor of ["var(--ow-bg)", "var(--ow-panel)"]) {
        const under = composite(resolvedColor(surfaceColor));
        for (const fill of fills) {
          expect(contrast(composite(fill), under), fill).toBeGreaterThanOrEqual(3);
        }
      }
      surface().focus();
      await userEvent.keyboard("{Home}");
      await expect.poll(tooltip).not.toBeNull();
      await settle();
      expect((await axeReport(document.body)).violations).toEqual([]);
    });
  }

  test("forced colors draw the slices in system colors, with an edge", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    await commands.setForcedColors("active");
    await render(<Sales config={{ ...config, cash: { label: "Cash", color: "red" } }} />);
    await drawn();
    const [first] = slices();
    const style = getComputedStyle(first as Element);
    expect(style.fill).not.toBe("rgb(255, 0, 0)");
    expect(style.stroke).not.toBe("none");
    expect(new Set(slices().map((el) => getComputedStyle(el).fill)).size).toBe(3);
  });

  test("the server renders the frame, the table, and the legend without warnings", () => {
    const errors = vi.spyOn(console, "error");
    onTestFinished(() => errors.mockRestore());
    const html = renderToString(<Sales />);
    expect(errors).not.toHaveBeenCalled();
    expect(html).toContain('role="img"');
    expect(html).toContain("<table>");
    expect(html).toContain("Cash");
  });
});
