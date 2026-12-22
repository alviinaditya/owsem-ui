import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Numpad as CssNumpad } from "../src/components/numpad/index";
import numpadCss from "../src/components/numpad/numpad.css?raw";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { cn } from "../src/tailwind/lib/cn";
import { Numpad as TwNumpad } from "../src/tailwind/numpad/index";
import {
  type NumpadSize,
  numpadSlots,
  numpadVariants,
} from "../src/tailwind/numpad/numpad-variants";
import bridge from "../src/tailwind.css?raw";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Numpad in Tailwind CSS v4 (src/tailwind/numpad) against numpad.css. Its keys are Buttons.

const SIZES: NumpadSize[] = ["sm", "md", "lg"];
const OVERRIDES =
  "rounded-none bg-red-500 text-red-500 text-sm opacity-50 gap-0 max-w-none min-h-0";

const tw = tailwindParity(
  classNames(
    ...Object.values(numpadSlots),
    ...Object.values(buttonSlots),
    ...SIZES.map((size) => numpadVariants({ size })),
    ...SIZES.flatMap((size) =>
      (["secondary", "ghost"] as const).map((variant) => buttonVariants({ variant, size })),
    ),
    OVERRIDES,
    "grid-cols-4 bg-green-500",
  ),
  [BUTTON_RIPPLE],
);

const props = [
  ...PROPS,
  "direction",
  "textAlign",
  "gridTemplateColumns",
  "fontVariantNumeric",
  "overflowWrap",
  "maxWidth",
  "userSelect",
  "clipPath",
  "animationName",
  "animationDuration",
];

type Kit = typeof CssNumpad;
const make = (name: string, ui: (Numpad: Kit) => ReactElement): Case => ({
  name,
  css: <div style={{ width: 320 }}>{ui(CssNumpad)}</div>,
  tw: <div style={{ width: 320 }}>{ui(TwNumpad)}</div>,
});

const full = (Numpad: Kit, size: NumpadSize, value = "1500") => (
  <Numpad.Root aria-label="A" size={size} value={value}>
    <Numpad.Display />
    <Numpad.Keys />
  </Numpad.Root>
);

const cases: Case[] = [
  ...SIZES.map((size) => make(size, (Numpad) => full(Numpad, size))),
  make("empty", (Numpad) => full(Numpad, "md", "")),
  make("masked", (Numpad) => (
    <Numpad.Root aria-label="A" maxLength={4} value="12">
      <Numpad.Display mask />
    </Numpad.Root>
  )),
  make("disabled", (Numpad) => (
    <Numpad.Root aria-label="A" disabled value="12">
      <Numpad.Display />
      <Numpad.Keys />
    </Numpad.Root>
  )),
  make("read only", (Numpad) => <Numpad.Root aria-label="A" readOnly />),
  make("invalid", (Numpad) => (
    <Numpad.Root aria-label="A" invalid maxLength={4} value="1">
      <Numpad.Display mask />
    </Numpad.Root>
  )),
  make("invalid amount", (Numpad) => (
    <Numpad.Root aria-label="A" invalid value="1">
      <Numpad.Display />
    </Numpad.Root>
  )),
  make("invalid and empty", (Numpad) => (
    <Numpad.Root aria-label="A" invalid>
      <Numpad.Display />
    </Numpad.Root>
  )),
  make("required, with its hidden input", (Numpad) => (
    <Numpad.Root aria-label="A" required name="a">
      <Numpad.Display />
    </Numpad.Root>
  )),
  make("decimal", (Numpad) => (
    <Numpad.Root aria-label="A" value="1.5">
      <Numpad.Display />
      <Numpad.Keys>
        <Numpad.Key value="000" />
        <Numpad.Decimal />
      </Numpad.Keys>
    </Numpad.Root>
  )),
  make("a user's class", (Numpad) => (
    <Numpad.Root aria-label="A" className="max-w-none gap-0">
      <Numpad.Keys className="grid-cols-4">
        <Numpad.Key value="1" className="rounded-none bg-green-500" />
        <Numpad.Key value="2" />
      </Numpad.Keys>
    </Numpad.Root>
  )),
];

const key = { target: "[data-key='1']", props };

describe("Numpad in Tailwind CSS v4 against numpad.css", () => {
  test("every size and state matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("hover, press, and focus match on a digit and a quiet key", {
    timeout: 60_000,
  }, async () => {
    for (const state of ["hover", "held", "focus"] as const) {
      await tw.states(cases, "md", state, key);
      // Clear is not a Tab stop: the keypad is one, on its first key.
      if (state !== "focus") {
        await tw.states(cases, "md", state, { target: "[data-key='clear']", props });
      }
    }
  });

  test("forced colors match", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
  });

  test("reduced motion matches: an invalid display blinks", { timeout: 60_000 }, async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
    await tw.motion(cases);
  });

  test("animations and transitions are the same", async () => {
    await tw.motion(cases);
  });

  test("the keyframes in tailwind.css are the ones in numpad.css", () => {
    const rules = (css: string): Record<string, string> => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css.replace(/@(layer|import)[^{;]*[{;]/g, ""));
      return Object.fromEntries(
        [...sheet.cssRules]
          .filter((rule): rule is CSSKeyframesRule => rule instanceof CSSKeyframesRule)
          .map((rule) => [rule.name, rule.cssText]),
      );
    };
    const mine = rules(numpadCss);
    expect(Object.keys(mine)).toEqual(["ow-numpad-shake", "ow-numpad-blink"]);
    for (const name of Object.keys(mine)) {
      expect(rules(bridge)[name]).toBe(mine[name]);
    }
  });
});

describe("className on Numpad in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <TwNumpad.Root aria-label="A" className="max-w-none">
        <TwNumpad.Keys className="grid-cols-4">
          <TwNumpad.Key value="1" className={OVERRIDES} />
        </TwNumpad.Keys>
      </TwNumpad.Root>,
    );
    const q = (slot: string) => screen.container.querySelector(`[data-slot=${slot}]`) as Element;
    expectStyles(q("numpad"), { maxWidth: "none" });
    expectStyles(q("numpad-key"), {
      borderTopLeftRadius: "0px",
      opacity: "0.5",
      minHeight: "0px",
    });
    expect(getComputedStyle(q("numpad-keys")).gridTemplateColumns.split(" ")).toHaveLength(4);
  });

  test("numpadVariants() output merges with a className, the user's last", () => {
    const merged = cn(numpadVariants({ size: "sm" }), "text-lg gap-0");
    expect(merged).toContain("text-lg");
    expect(merged).not.toContain("text-[0.8125rem]");
    expect(merged).not.toContain("gap-[0.75em]");
  });
});
