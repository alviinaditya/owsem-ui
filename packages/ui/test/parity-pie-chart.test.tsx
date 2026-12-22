import { type ComponentProps, type ReactElement, useId } from "react";
import { describe, expect, test } from "vitest";
import { PieChart as CssPie } from "../src/components/pie-chart/index";
import { cn } from "../src/tailwind/lib/cn";
import { PieChart as TwPie } from "../src/tailwind/pie-chart/index";
import {
  pieChartSeriesVariants,
  pieChartSlots,
} from "../src/tailwind/pie-chart/pie-chart-variants";
import {
  type Case,
  classNames,
  expectStyles,
  MOTION,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Pie Chart in Tailwind CSS v4 (src/tailwind/pie-chart) against pie-chart.css.

const OVERRIDES = "gap-4 bg-red-500 text-red-500 rounded-none min-w-24";

const tw = tailwindParity(
  classNames(
    ...Object.values(pieChartSlots),
    ...[0, 1, 2, 3, 4].map(pieChartSeriesVariants),
    OVERRIDES,
  ),
);

// What SVG draws with, besides the box and the type.
const SVG = [...PROPS, "fill", "stroke", "strokeWidth", "aspectRatio", "containerType"];

const data = [
  { method: "cash", total: 500 },
  { method: "qris", total: 300 },
  { method: "card", total: 200 },
];
const config = {
  cash: { label: "Cash" },
  qris: { label: "QRIS" },
  card: { label: "Card", color: "rgb(200, 0, 120)" },
};

type Kit = typeof CssPie;
type Props = Partial<ComponentProps<Kit["Root"]>>;

function pie(Pie: Kit, props: Props = {}): ReactElement {
  return (
    <Pie.Root data={data} name="method" value="total" config={config} aria-label="Sales" {...props}>
      <Pie.Pie />
      <Pie.Center>1,000</Pie.Center>
      <Pie.Tooltip />
      <Pie.Legend />
    </Pie.Root>
  );
}

const make = (name: string, props: Props = {}): Case => ({
  name,
  css: pie(CssPie, props),
  tw: pie(TwPie, props),
});

const cases: Case[] = [
  make("pie"),
  make("donut", { variant: "donut" }),
  make("a slice hidden", { defaultHiddenSlices: ["qris"] }),
  make("all hidden", { variant: "donut", defaultHiddenSlices: ["cash", "qris", "card"] }),
  make("loading over data", { loading: true }),
  make("loading with none", { variant: "donut", loading: true, data: [] }),
  make("empty", { data: [] }),
  make("with a height", { style: { blockSize: 240 } }),
];

/** Waits until the pie has been measured and has swept in. */
async function ready(side: Element) {
  const chart = side.querySelector('[data-slot="pie-chart"]');
  if (!chart || chart.hasAttribute("data-empty")) return;
  const hollow = side.querySelector('[data-slot="pie-chart-hollow"]');
  if (hollow) return;
  let last = "";
  await expect
    .poll(() => {
      const now = [...side.querySelectorAll('[data-slot="pie-chart-slice"]')]
        .map((slice) => slice.getAttribute("d"))
        .join();
      const same = now !== "" && now === last;
      last = now;
      return same;
    })
    .toBe(true);
}

/** Puts the tooltip on the first slice, as a pointer over it does. */
async function point(side: Element) {
  await ready(side);
  const surface = side.querySelector('[data-slot="pie-chart-surface"]');
  const box = surface?.getBoundingClientRect();
  if (!box) return;
  surface?.dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      clientX: box.left + box.width * 0.9,
      clientY: box.top + box.height / 2,
    }),
  );
  await expect.poll(() => side.querySelector('[data-slot="pie-chart-tooltip"]')).not.toBeNull();
}

describe("Pie Chart parity", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`every state matches (${theme})`, async () => {
      await tw.parity(cases, { theme, prepare: ready, props: SVG });
    });
  }

  test("right to left matches", async () => {
    await tw.parity(cases, { dir: "rtl", prepare: ready, props: SVG });
  });

  test("the tooltip matches", async () => {
    await tw.parity(cases.slice(0, 2), { prepare: point, props: SVG });
  });

  test("motion matches, with and without less of it", async () => {
    const names = ["pie", "donut", "loading with none"];
    await tw.motion(cases, { names, prepare: ready });
    await setMedia("reduced-motion");
    await tw.motion(cases, { names, prepare: ready });
    expect(MOTION.length).toBeGreaterThan(0);
  });

  for (const media of ["forced-colors", "more-contrast"] as const) {
    test(`${media} matches`, async () => {
      await setMedia(media);
      await tw.parity(cases, { prepare: ready, props: SVG });
    });
  }

  test("a user's utilities win", async () => {
    function Probe() {
      const id = useId();
      return (
        <div id={id}>{pie(TwPie, { className: "gap-4 bg-red-500 rounded-none min-w-24" })}</div>
      );
    }
    const screen = await tw.mount([{ name: "override", css: <span />, tw: <Probe /> }]);
    const chart = screen.container.querySelector('[data-slot="pie-chart"]') as Element;
    expectStyles(chart, { rowGap: "16px", minWidth: "96px", borderTopLeftRadius: "0px" });
    expect(cn(pieChartSlots.root, OVERRIDES)).toContain("min-w-24");
    expect(cn(pieChartSlots.root, OVERRIDES)).not.toContain("min-w-0");
  });
});
