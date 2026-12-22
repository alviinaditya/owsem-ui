import { type ComponentProps, type ReactElement, useId } from "react";
import { describe, expect, test } from "vitest";
import { Chart as CssChart } from "../src/components/chart/index";
import { chartSeriesVariants, chartSlots } from "../src/tailwind/chart/chart-variants";
import { Chart as TwChart } from "../src/tailwind/chart/index";
import { cn } from "../src/tailwind/lib/cn";
import {
  type Case,
  classNames,
  expectStyles,
  MOTION,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Chart in Tailwind CSS v4 (src/tailwind/chart) against chart.css.

const OVERRIDES = "gap-4 bg-red-500 text-red-500 rounded-none min-w-24";

const tw = tailwindParity(
  classNames(...Object.values(chartSlots), ...[0, 1, 2, 3, 4].map(chartSeriesVariants), OVERRIDES),
);

// What SVG draws with, besides the box and the type.
const SVG = [
  ...PROPS,
  "fill",
  "stroke",
  "strokeWidth",
  "strokeDasharray",
  "strokeLinecap",
  "stopColor",
  "stopOpacity",
  "visibility",
  "vectorEffect",
  "clipPath",
  "fontVariantNumeric",
  "gridRowStart",
  "gridTemplateRows",
  "aspectRatio",
];
// The gradient's id is each chart's own.
const PAINT = { props: SVG.filter((name) => name !== "content") };

const data = [
  { day: "Mon", now: 100, last: 300, extra: 50 },
  { day: "Tue", now: 260, last: 180, extra: 90 },
  { day: "Wed", now: 180, last: 220, extra: 40 },
];
const config = {
  now: { label: "This week" },
  last: { label: "Last week" },
  extra: { label: "Extra", color: "rgb(200, 0, 120)" },
};

type Kit = typeof CssChart;
type Props = Partial<ComponentProps<Kit["Root"]>>;

function lines(Chart: Kit, props: Props = {}): ReactElement {
  return (
    <Chart.Root data={data} x="day" config={config} aria-label="Sales" {...props}>
      <Chart.Grid />
      <Chart.XAxis />
      <Chart.YAxis />
      <Chart.Area series="now" />
      <Chart.Line series="last" dashed />
      <Chart.Line series="extra" curve="linear" />
      <Chart.Tooltip />
      <Chart.Legend />
    </Chart.Root>
  );
}

function bars(Chart: Kit, props: Props = {}): ReactElement {
  return (
    <Chart.Root data={data} x="day" config={config} aria-label="Sales" {...props}>
      <Chart.Grid />
      <Chart.XAxis />
      <Chart.YAxis />
      <Chart.Bar series="now" />
      <Chart.Bar series="last" />
      <Chart.Bar series="extra" />
      <Chart.Tooltip />
      <Chart.Legend />
    </Chart.Root>
  );
}

function stacked(Chart: Kit): ReactElement {
  return (
    <Chart.Root data={data} x="day" config={config} aria-label="Sales">
      <Chart.YAxis />
      <Chart.YAxis side="end" />
      <Chart.Bar series="now" stack="a" />
      <Chart.Bar series="last" stack="a" />
      <Chart.Line series="extra" axis="end" />
      <Chart.Tooltip />
      <Chart.Legend />
    </Chart.Root>
  );
}

const make = (name: string, ui: (Chart: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssChart),
  tw: ui(TwChart),
});

const cases: Case[] = [
  make("lines", (Chart) => lines(Chart)),
  make("bars", (Chart) => bars(Chart)),
  make("stacked, with two axes", stacked),
  make("a series hidden", (Chart) => bars(Chart, { defaultHiddenSeries: ["last"] })),
  make("loading over data", (Chart) => lines(Chart, { loading: true })),
  make("loading with none", (Chart) => lines(Chart, { loading: true, data: [] })),
  make("empty", (Chart) => lines(Chart, { data: [] })),
  make("with a height", (Chart) => lines(Chart, { style: { blockSize: 320 } })),
];

/** Waits until the chart has been measured and drawn. */
async function ready(side: Element) {
  if (!side.querySelector("table")) return;
  await expect.poll(() => side.querySelectorAll("text").length).toBeGreaterThan(0);
  // Each chart's gradient has an id of its own; one name on both sides compares the fills.
  for (const gradient of side.querySelectorAll("linearGradient")) {
    const fills = gradient.parentElement?.querySelectorAll('[fill^="url("]') ?? [];
    for (const fill of fills) fill.setAttribute("fill", "url(#same)");
    gradient.id = "same";
  }
}

/** Puts the tooltip on the middle position, as a pointer over it does. */
async function point(side: Element) {
  await ready(side);
  const surface = side.querySelector('[data-slot="chart-surface"]');
  const box = surface?.getBoundingClientRect();
  if (!box) return;
  // React listens for pointerover to start following a pointer.
  surface?.dispatchEvent(
    new PointerEvent("pointermove", { bubbles: true, clientX: box.left + box.width / 2 }),
  );
  await expect.poll(() => side.querySelector('[data-slot="chart-tooltip"]')).not.toBeNull();
}

describe("Chart parity", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`every state matches (${theme})`, async () => {
      await tw.parity(cases, { theme, prepare: ready, ...PAINT });
    });
  }

  test("right to left matches", async () => {
    await tw.parity(cases, { dir: "rtl", prepare: ready, ...PAINT });
  });

  test("the tooltip matches", async () => {
    await tw.parity(cases.slice(0, 3), { prepare: point, ...PAINT });
  });

  test("motion matches, with and without less of it", async () => {
    const running = async (side: Element) => ready(side);
    const names = ["lines", "bars", "loading with none"];
    await tw.motion(cases, { names, prepare: running });
    await setMedia("reduced-motion");
    await tw.motion(cases, { names, prepare: running });
    expect(MOTION.length).toBeGreaterThan(0);
  });

  for (const media of ["forced-colors", "more-contrast"] as const) {
    test(`${media} matches`, async () => {
      await setMedia(media);
      await tw.parity(cases, { prepare: ready, ...PAINT });
    });
  }

  test("a user's utilities win", async () => {
    function Probe() {
      const id = useId();
      return (
        <div id={id}>{lines(TwChart, { className: "gap-4 bg-red-500 rounded-none min-w-24" })}</div>
      );
    }
    const screen = await tw.mount([{ name: "override", css: <span />, tw: <Probe /> }]);
    const chart = screen.container.querySelector('[data-slot="chart"]') as Element;
    expectStyles(chart, { rowGap: "16px", minWidth: "96px", borderTopLeftRadius: "0px" });
    expect(cn(chartSlots.root, OVERRIDES)).toContain("min-w-24");
    expect(cn(chartSlots.root, OVERRIDES)).not.toContain("min-w-0");
  });
});
