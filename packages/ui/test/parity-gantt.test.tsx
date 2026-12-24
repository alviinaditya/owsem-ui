import type { ReactElement } from "react";
import { describe, test } from "vitest";
import { Gantt as CssGantt, type GanttItem } from "../src/components/gantt/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { ganttSlots } from "../src/tailwind/gantt/gantt-variants";
import { Gantt as TwGantt } from "../src/tailwind/gantt/index";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import {
  toggleGroupSlots,
  toggleGroupVariants,
} from "../src/tailwind/toggle-group/toggle-group-variants";
import { BUTTON_RIPPLE, type Case, classNames, PROPS, setMedia, tailwindParity } from "./parity";

// Gantt in Tailwind CSS v4 (src/tailwind/gantt) against gantt.css.

const tw = tailwindParity(
  classNames(
    ...Object.values(ganttSlots),
    ...Object.values(buttonSlots),
    buttonVariants({ variant: "secondary", size: "sm" }),
    toggleGroupVariants({ size: "sm", variant: "soft" }),
    ...Object.values(toggleGroupSlots),
    ...Object.values(glideSlots),
  ),
  [
    BUTTON_RIPPLE,
    {
      what: /^transition(Duration|TimingFunction)$/,
      part: /toggle-group-scroll-button/,
      reason: "With reduced motion neither transitions; only the unused times differ.",
    },
  ],
);

const d = (month: number, date: number) => new Date(2027, month, date);
const ITEMS: GanttItem[] = [
  { id: "design", title: "Design", start: d(0, 4), end: d(0, 8), group: "shop", progress: 0.6 },
  {
    id: "build",
    title: "Build",
    start: d(0, 11),
    end: d(0, 15),
    group: "shop",
    dependsOn: ["design"],
  },
  { id: "launch", title: "Launch", start: d(0, 19), end: d(0, 19), group: "shop", milestone: true },
  { id: "tiny", title: "A very long quality assurance pass", start: d(0, 12), end: d(0, 12) },
];
const GROUPS = [{ id: "shop", title: "Storefront" }];

const PAINT = {
  props: [...PROPS, "fill", "stroke", "strokeWidth", "rotate", "clipPath", "userSelect"],
};

type Kit = typeof CssGantt;

const draw = (Gantt: Kit, props: Partial<Parameters<Kit["Root"]>[0]> = {}): ReactElement => (
  <Gantt.Root
    items={ITEMS}
    groups={GROUPS}
    today={d(0, 12)}
    range={{ start: d(0, 3), end: d(0, 23) }}
    aria-label="Roadmap"
    {...props}
  />
);

const change = () => {};
const make = (name: string, props: Parameters<typeof draw>[1] = {}): Case => ({
  name,
  css: draw(CssGantt, props),
  tw: draw(TwGantt as Kit, props),
});

const cases: Case[] = [
  make("read only"),
  make("editable", { onItemChange: change }),
  make("month", { scale: "month" }),
  make("folded", { collapsedGroups: ["shop"] }),
  make("empty", { items: [] }),
];

// The chart measures itself, and draws the connectors after.
const drawn = () => new Promise<void>((resolve) => setTimeout(resolve, 100));

describe("Gantt parity", () => {
  test("in light", () => tw.parity(cases, { ...PAINT, prepare: drawn }));
  test("in dark, right to left", () =>
    tw.parity(cases, { ...PAINT, theme: "dark", dir: "rtl", prepare: drawn }));
  test("with more contrast", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { ...PAINT, prepare: drawn });
  });
  test("with forced colors", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { ...PAINT, prepare: drawn });
  });
  test("with motion", () => tw.motion(cases, { prepare: drawn }));
  test("with reduced motion", async () => {
    await setMedia("reduced-motion");
    await tw.motion(cases, { prepare: drawn });
  });
  test.each(["move", "end"])("while a bar is carried: %s", async (mode) => {
    let pointerId = 20;
    const lift = async (side: Element) => {
      await drawn();
      const bar = side.querySelector('[data-slot="gantt-bar"]') as HTMLElement;
      const target = mode === "end" ? (bar.querySelector('[data-edge="end"]') as Element) : bar;
      const { x, y } = target.getBoundingClientRect();
      // A pointer of its own for each side: both listen on the window.
      const at = { bubbles: true, pointerId: ++pointerId, button: 0, clientX: x, clientY: y };
      target.dispatchEvent(new PointerEvent("pointerdown", at));
      window.dispatchEvent(new PointerEvent("pointermove", { ...at, clientX: x + 48 }));
      await drawn();
    };
    await tw.parity([make("editable", { onItemChange: change })], {
      ...PAINT,
      props: [...PAINT.props, "cursor", "position"],
      prepare: lift,
    });
  });
  test("on a focused bar", () =>
    tw.states(cases, "editable", "focus", {
      ...PAINT,
      target: '[data-slot="gantt-bar"]',
      prepare: drawn,
    }));
  test("on a hovered bar", () =>
    tw.states(cases, "editable", "hover", {
      ...PAINT,
      target: '[data-slot="gantt-bar"]',
      prepare: drawn,
    }));
});
