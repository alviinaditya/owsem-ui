import { DirectionProvider } from "@base-ui/react/direction-provider";
import { useState } from "react";
import { flushSync } from "react-dom";
import { beforeEach, describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { rect, TOL } from "../../../test/geometry.ts";
import { setMedia } from "../../../test/parity";
import { timerFrames } from "../../../test/timer-frames.ts";
import type { Filter, FilterField } from "./filter-items";
import { FilterBar } from "./index";

// Every control of the bar is one height; segments fill their chip; chips wrap inside a narrow
// screen; and a chip that goes leaves a copy while the rest slide to their places.
const q = (slot: string) => document.querySelector(`[data-slot="${slot}"]`) as HTMLElement;
const all = (slot: string) => [
  ...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]:not([data-leaving])`),
];
const close = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(TOL);
// The slide and the copy are placed from offsets, which are whole pixels, a few of them added up.
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1.5);
// A click that has rendered when it returns, so its motion can be stopped before any of it runs.
const press = (el: HTMLElement | undefined) => flushSync(() => el?.click());
const rem = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

const fields: FilterField<never>[] = [
  {
    id: "status",
    label: "Status",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
      </svg>
    ),
    type: "options",
    options: ["To do", "In progress", "A status with a name far too long for one narrow chip"],
    getValue: () => null,
  },
  { id: "due", label: "Due date", type: "date", getValue: () => null },
];
const STATUS: Filter = { id: "a", field: "status", operator: "is", value: ["To do"] };
const DUE: Filter = { id: "b", field: "due", operator: "before", value: ["2026-12-24"] };
const LONG: Filter = {
  id: "c",
  field: "status",
  operator: "is-not",
  value: ["A status with a name far too long for one narrow chip"],
};

function App({ initial }: { initial: Filter[] }) {
  const [value, setValue] = useState(initial);
  return (
    <div style={{ padding: 16 }}>
      <FilterBar.Root fields={fields} value={value} onValueChange={setValue} />
    </div>
  );
}

const sliding = () =>
  document
    .getAnimations()
    .filter((a) =>
      (a.effect as KeyframeEffect).getKeyframes().some((frame) => frame.translate !== undefined),
    );

describe("Filter Bar geometry", () => {
  // The browser's own frames again, for a test that needs a ResizeObserver to report.
  let ownFrames: () => void;
  beforeEach(() => {
    ownFrames = timerFrames();
  });

  test("the buttons and chips are one height, and segments fill the chip", async () => {
    await page.viewport(900, 600);
    await render(<App initial={[STATUS, DUE]} />);
    const chip = rect(q("filter-bar-chip"));
    close(chip.height, 2 * rem());
    close(rect(q("filter-bar-add")).height, rect(q("filter-bar-clear")).height);
    if (rem() === 16) close(rect(q("filter-bar-add")).height, chip.height);
    expect(getComputedStyle(q("filter-bar-field")).cursor).not.toBe("pointer");
    for (const slot of ["field", "operator", "value", "remove"]) {
      close(rect(q(`filter-bar-${slot}`)).height, chip.height - 2);
    }
    expect(rect(q("filter-bar-remove")).width).toBeGreaterThanOrEqual(24);
    const centers = [q("filter-bar-add"), ...all("filter-bar-chip"), q("filter-bar-clear")].map(
      (el) => rect(el).top + rect(el).height / 2,
    );
    for (const center of centers) close(center, centers[0] as number);
  });

  test("on a narrow screen the chips wrap, and a long value is cut", async () => {
    await page.viewport(320, 600);
    await render(<App initial={[STATUS, DUE, LONG]} />);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
    for (const chip of all("filter-bar-chip")) {
      expect(rect(chip).right).toBeLessThanOrEqual(304 + TOL);
      close(rect(chip).height, 2 * rem());
    }
    const label = all("filter-bar-value")[2]?.firstElementChild as HTMLElement;
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
  });

  test("the panel is 16rem wide, under the Filter button's start", async () => {
    await page.viewport(900, 600);
    await render(<App initial={[]} />);
    await userEvent.click(q("filter-bar-add"));
    await expect.poll(() => q("filter-bar-panel")).not.toBeNull();
    await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
    close(q("filter-bar-panel").offsetWidth, 16 * rem());
    close(rect(q("popover-popup")).left, rect(q("filter-bar-add")).left);
    expect(getComputedStyle(q("popover-popup")).paddingTop).toBe("0px");
  });

  test("right to left, a chip reads from the right", async () => {
    await page.viewport(900, 600);
    await render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <App initial={[STATUS]} />
        </div>
      </DirectionProvider>,
    );
    const field = rect(q("filter-bar-field"));
    expect(field.left).toBeGreaterThan(rect(q("filter-bar-remove")).left);
    expect(getComputedStyle(q("filter-bar-field")).borderRightWidth).toBe("0px");
    expect(getComputedStyle(q("filter-bar-operator")).borderRightWidth).toBe("1px");
  });

  test("a removed chip leaves a copy where it was, and the rest slide", async () => {
    await page.viewport(900, 600);
    await render(<App initial={[STATUS, DUE]} />);
    const was = rect(q("filter-bar-chip"));
    const moved = rect(all("filter-bar-chip")[1] as HTMLElement);
    press(q("filter-bar-remove"));
    const ghost = document.querySelector("[data-leaving]") as HTMLElement;
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    near(rect(ghost).left, was.left);
    near(rect(ghost).top, was.top);
    // At its start the slide puts the chip back where it was.
    expect(sliding().length).toBeGreaterThan(0);
    near(rect(q("filter-bar-chip")).left, moved.left);
    for (const animation of document.getAnimations()) animation.finish();
    close(rect(q("filter-bar-chip")).left, was.left);
    await expect.poll(() => document.querySelector("[data-leaving]")).toBeNull();
  });

  // A ResizeObserver reports only when a frame is drawn: no timer stands in, so wait as long as it takes.
  const drawn = { timeout: 60_000 };

  test("chips that rewrapped with the screen do not slide at the next change", drawn, async () => {
    ownFrames();
    await page.viewport(900, 600);
    function Again() {
      const [count, setCount] = useState(0);
      return (
        <div style={{ padding: 16 }}>
          <FilterBar.Root fields={fields} defaultValue={[STATUS, DUE]} data-count={count} />
          <button type="button" onClick={() => setCount(count + 1)}>
            Again
          </button>
        </div>
      );
    }
    await render(<Again />);
    const wide = rect(all("filter-bar-chip")[1] as HTMLElement);
    await page.viewport(320, 600);
    await expect.poll(() => rect(all("filter-bar-chip")[1] as HTMLElement).top).not.toBe(wide.top);
    // The observer reports after layout, before the next frame paints.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    // A render of the app renders the bar again, and nothing has moved since the screen changed.
    press(document.querySelector<HTMLElement>("button:not([data-slot])") ?? undefined);
    expect(document.querySelector('[data-count="1"]')).not.toBeNull();
    expect(sliding()).toEqual([]);
  });

  test("a segment's panel and menu open under the segment pressed", async () => {
    await page.viewport(900, 600);
    await render(<App initial={[STATUS, DUE]} />);
    for (const [slot, popup] of [
      ["filter-bar-value", "popover-popup"],
      ["filter-bar-operator", "menu-popup"],
    ] as const) {
      const segment = all(slot)[1] as HTMLElement;
      await userEvent.click(segment);
      await expect.poll(() => q(popup)).not.toBeNull();
      await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
      // The panel starts where its segment does; a menu centres on it, as every Menu does.
      const at = (box: DOMRect) => (popup === "menu-popup" ? box.left + box.width / 2 : box.left);
      expect(Math.abs(at(rect(q(popup))) - at(rect(segment)))).toBeLessThanOrEqual(1);
      await userEvent.keyboard("{Escape}");
      await expect.poll(() => q(popup)).toBeNull();
    }
  });

  test("a slide interrupted by another goes on from where the chip was", async () => {
    await page.viewport(900, 600);
    await render(<App initial={[STATUS, DUE, { ...LONG, value: ["To do"] }]} />);
    const last = () => all("filter-bar-chip").at(-1) as HTMLElement;
    press(all("filter-bar-remove")[0]);
    expect(all("filter-bar-chip")).toHaveLength(2);
    const first = document.getAnimations();
    for (const animation of first) {
      animation.pause();
      animation.currentTime = 60;
    }
    const was = rect(last());
    press(all("filter-bar-remove")[0]);
    expect(all("filter-bar-chip")).toHaveLength(1);
    for (const animation of document.getAnimations()) {
      if (first.includes(animation)) continue;
      animation.pause();
      animation.currentTime = 0;
    }
    // A jump would be the width of a chip.
    near(rect(last()).left, was.left);
    near(rect(last()).top, was.top);
  });

  test("the copy that leaves starts where its chip was, inside a positioned wrapper too", async () => {
    await page.viewport(900, 600);
    await render(
      <FilterBar.Root fields={fields} defaultValue={[STATUS]}>
        <FilterBar.Add />
        <div style={{ position: "relative", marginInlineStart: 80, paddingBlockStart: 12 }}>
          <FilterBar.Chips />
        </div>
      </FilterBar.Root>,
    );
    const was = rect(q("filter-bar-chip"));
    press(q("filter-bar-remove"));
    const ghost = document.querySelector("[data-leaving]") as HTMLElement;
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    near(rect(ghost).left, was.left);
    near(rect(ghost).top, was.top);
  });

  test("with reduced motion nothing slides or grows", async () => {
    await setMedia("reduced-motion");
    await render(<App initial={[STATUS, DUE]} />);
    press(q("filter-bar-remove"));
    expect(document.querySelector("[data-leaving]")).not.toBeNull();
    expect(sliding()).toEqual([]);
    const scaled = document
      .getAnimations()
      .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
      .filter((frame) => frame.scale !== undefined);
    expect(scaled).toEqual([]);
  });
});
