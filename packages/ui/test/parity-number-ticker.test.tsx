import type { CSSProperties, ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { NumberTicker as CssNumberTicker } from "../src/components/number-ticker/number-ticker";
import { cn } from "../src/tailwind/lib/cn";
import { NumberTicker as TwNumberTicker } from "../src/tailwind/number-ticker/number-ticker";
import { numberTickerSlots } from "../src/tailwind/number-ticker/number-ticker-variants";
import {
  type Case,
  classNames,
  expectStyles,
  frame,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Number Ticker in Tailwind CSS v4 (src/tailwind/number-ticker) against number-ticker.css.

// What the window and the columns draw that PROPS leaves out.
const props = [
  ...PROPS,
  "maskImage",
  "gridTemplateColumns",
  "direction",
  "unicodeBidi",
  "fontVariantNumeric",
  "userSelect",
  "clipPath",
  "animationName",
  "animationDuration",
  "insetInlineStart",
  "insetBlockStart",
];

const OVERRIDES = "inline-block opacity-50 font-bold";

const tw = tailwindParity(classNames(...Object.values(numberTickerSlots), OVERRIDES));

const USD = { style: "currency", currency: "USD" } as const;

interface Kit {
  NumberTicker: typeof CssNumberTicker;
}
const css: Kit = { NumberTicker: CssNumberTicker };
const twind: Kit = { NumberTicker: TwNumberTicker };

const make = (name: string, ui: (kit: Kit) => ReactElement): Case => ({
  name,
  css: ui(css),
  tw: ui(twind),
});

const cases: Case[] = [
  make("a number", ({ NumberTicker }) => <NumberTicker value={1284} locale="en-US" />),
  make("a price", ({ NumberTicker }) => (
    <NumberTicker value={-1284.5} locale="en-US" format={USD} />
  )),
  make("in Indonesian", ({ NumberTicker }) => (
    <NumberTicker
      value={1284500.5}
      locale="id-ID"
      format={{ style: "currency", currency: "IDR" }}
    />
  )),
  make("compact", ({ NumberTicker }) => (
    <NumberTicker value={1284500} locale="en-US" format={{ notation: "compact" }} />
  )),
  make("in a heading", ({ NumberTicker }) => (
    <h2 style={{ fontSize: 32, margin: 0 }}>
      Join <NumberTicker value={12480} locale="en-US" /> makers
    </h2>
  )),
  make("a count", ({ NumberTicker }) => <NumberTicker mode="count" value={48210} locale="en-US" />),
  make("moving", ({ NumberTicker }) => <NumberTicker value={1234} locale="en-US" />),
  make("starting", ({ NumberTicker }) => <NumberTicker value={1234} locale="en-US" />),
  make("ending", ({ NumberTicker }) => <NumberTicker value={1234} locale="en-US" />),
  make("a symbol changing", ({ NumberTicker }) => (
    <NumberTicker value={5} locale="en-US" format={USD} />
  )),
  make("with overrides", ({ NumberTicker }) => (
    <NumberTicker className={OVERRIDES} value={42} locale="en-US" />
  )),
  make("with a style", ({ NumberTicker }) => (
    <NumberTicker value={42} locale="en-US" style={{ fontSize: 40 } as CSSProperties} />
  )),
];

// The states the component sets while it moves, put on by hand: its transitions are frozen, so a
// real change would be over before it is measured.
const mark = (side: Element) => {
  const name = side.closest("[data-case]")?.getAttribute("data-case");
  const digits = [...side.querySelectorAll<HTMLElement>("[data-slot=number-ticker-digit]")];
  if (name === "starting")
    for (const digit of digits) digit.setAttribute("data-starting-style", "");
  if (name === "ending") for (const digit of digits) digit.setAttribute("data-ending-style", "");
  if (name === "moving") {
    for (const digit of digits) {
      const entries = [...digit.querySelectorAll<HTMLElement>("[data-slot=number-ticker-entry]")];
      const strip = entries[0]?.parentElement;
      for (const entry of entries) {
        entry.setAttribute("data-moving", "");
        const old = entry.cloneNode(true) as HTMLElement;
        old.removeAttribute("data-to");
        old.setAttribute("data-from", "");
        old.style.setProperty("--_i", "-3");
        strip?.append(old);
      }
      strip?.setAttribute("data-snap", "");
      digit.style.setProperty("--_laps", "1");
      digit.style.setProperty("--_rank", "2");
    }
  }
  if (name === "a symbol changing") {
    for (const text of side.querySelectorAll("[data-slot=number-ticker-symbol] > :first-child")) {
      text.setAttribute("data-entering", "");
    }
  }
};

describe("Number Ticker in Tailwind CSS v4 against number-ticker.css", () => {
  test("every case matches in the light theme, including the states while it moves", async () => {
    await tw.parity(cases, { props, prepare: mark });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props, prepare: mark });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", props, prepare: mark });
  });

  test("reduced motion matches: a short fade, no travel or growth", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props, prepare: mark });
  });

  test("forced colors and more contrast change nothing", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props, prepare: mark });
    await setMedia("more-contrast");
    await tw.parity(cases, { props, prepare: mark });
  });

  test("transitions and animations are the same: properties, durations, easings", async () => {
    await tw.motion(cases, { props, prepare: mark });
  });

  test("the same under reduced motion", async () => {
    await setMedia("reduced-motion");
    await tw.motion(cases, { props, prepare: mark });
  });
});

describe("a roll in Tailwind CSS v4", () => {
  test("the digit turns, then one entry is left", async () => {
    tw.load();
    const screen = await render(<TwNumberTicker value={1} locale="en-US" />);
    await frame();
    await frame();
    await screen.rerender(<TwNumberTicker value={4} locale="en-US" />);
    const root = screen.container.firstElementChild as HTMLElement;
    const strip = root.querySelector(
      ".ow-number-ticker__strip, [data-slot=number-ticker-digit] > span:last-child > span",
    ) as HTMLElement;
    expect(strip).not.toBeNull();
    expect(root.querySelectorAll("[data-slot=number-ticker-entry]").length).toBeGreaterThan(1);
    for (const animation of root.getAnimations({ subtree: true })) animation.finish();
    await expect
      .poll(() => root.querySelectorAll("[data-slot=number-ticker-entry]").length, {
        timeout: 3000,
      })
      .toBe(1);
  });
});

describe("className on Number Ticker in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(<TwNumberTicker className={OVERRIDES} value={42} locale="en-US" />);
    const root = screen.container.firstElementChild;
    if (!root) throw new Error("not rendered");
    expectStyles(root, { display: "inline-block", opacity: "0.5", fontWeight: "700" });
  });

  test("the slots merge with a className, the user's last", () => {
    expect(cn(numberTickerSlots.root, "font-bold")).toContain("font-bold");
    expect(cn(numberTickerSlots.root, "relative absolute")).not.toContain(" relative");
  });
});
