import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Spinner as CssSpinner } from "../src/components/spinner/index";
import { cn } from "../src/tailwind/lib/cn";
import { Spinner as TwSpinner } from "../src/tailwind/spinner/index";
import {
  type SpinnerSize,
  spinnerSlots,
  spinnerVariants,
} from "../src/tailwind/spinner/spinner-variants";
import { type Case, classNames, expectStyles, setMedia, tailwindParity } from "./parity";

// Spinner in Tailwind CSS v4 (src/tailwind/spinner) against spinner.css.

const SIZES: SpinnerSize[] = ["sm", "md", "lg"];
const OVERRIDES = "size-8 text-red-500 align-top";

const tw = tailwindParity(
  classNames(
    ...Object.values(spinnerSlots),
    spinnerVariants(),
    ...SIZES.map((size) => spinnerVariants({ size })),
    OVERRIDES,
    "animate-none",
  ),
  [
    {
      what: /^animationName$/,
      part: /spinner-indicator/,
      reason:
        "The keyframes are ow-spinner-spin and ow-spinner-pulse in spinner.css, and the shared ow-spin and ow-pulse of Button's spinner in tailwind.css: the same frames.",
    },
  ],
);

type Kit = typeof CssSpinner;
const make = (name: string, ui: (Spinner: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssSpinner),
  tw: ui(TwSpinner),
});

const cases: Case[] = [
  make("following the text", (Spinner) => <Spinner />),
  ...SIZES.map((size) => make(size, (Spinner) => <Spinner size={size} />)),
  make("in large text", (Spinner) => (
    <p style={{ fontSize: 28, color: "rgb(0, 128, 0)" }}>
      <Spinner /> Loading
    </p>
  )),
  make("decorative beside a text", (Spinner) => (
    <p role="status" style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Spinner aria-hidden /> Saving
    </p>
  )),
  make("centered over an area", (Spinner) => (
    <div style={{ position: "relative", blockSize: 120, display: "grid", placeItems: "center" }}>
      <Spinner size="lg" label="Memuat" />
    </div>
  )),
  make("rendered as a div", (Spinner) => <Spinner render={<div />} />),
];

describe("Spinner in Tailwind CSS v4 against spinner.css", () => {
  test("every size matches in the light theme", async () => {
    await tw.parity(cases);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl" });
  });

  test("and in forced colors", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases);
  });

  test("the turn is the same: duration, easing, and repeats", async () => {
    await tw.motion(cases);
  });

  test("and with reduced motion both pulse the same way", async () => {
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });

  test("the keyframes turn in one and pulse in the other, by the same names but the prefix", async () => {
    for (const reduced of [false, true]) {
      if (reduced) await setMedia("reduced-motion");
      const screen = await tw.mount(cases.slice(0, 1), { live: true });
      const names = [...screen.container.querySelectorAll("svg")].map((svg) =>
        getComputedStyle(svg).animationName.replace(/^ow-(spinner-)?/, ""),
      );
      expect(names).toEqual(reduced ? ["pulse", "pulse"] : ["spin", "spin"]);
    }
  });
});

describe("className on Spinner in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(<TwSpinner className={OVERRIDES} />);
    const spinner = screen.container.querySelector("[data-slot=spinner]");
    if (!spinner) throw new Error("not rendered");
    expectStyles(spinner, {
      width: "32px",
      height: "32px",
      color: "oklch(0.637 0.237 25.331)",
      verticalAlign: "top",
    });
  });

  test("spinnerVariants() output merges with a className, the user's last", () => {
    const merged = cn(spinnerVariants({ size: "lg" }), "text-2xl size-8");
    expect(merged).toContain("text-2xl");
    expect(merged).not.toContain("text-[1rem]");
    expect(merged).not.toContain("size-[calc(1em_+_2px)]");
    expect(cn(spinnerSlots.indicator, "animate-none")).not.toContain("animate-[ow-spin");
  });
});
