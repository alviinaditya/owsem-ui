import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { StatusDot as CssStatusDot } from "../src/components/status-dot/status-dot";
import { cn } from "../src/tailwind/lib/cn";
import { StatusDot as TwStatusDot } from "../src/tailwind/status-dot/status-dot";
import {
  type StatusDotSize,
  type StatusDotTone,
  statusDotVariants,
} from "../src/tailwind/status-dot/status-dot-variants";
import {
  type Case,
  classNames,
  expectStyles,
  frame,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Status Dot in Tailwind CSS v4 (src/tailwind/status-dot) against status-dot.css.

const SIZES: StatusDotSize[] = ["sm", "md", "lg"];
const TONES: StatusDotTone[] = ["neutral", "accent", "good", "warning", "critical"];
const OVERRIDES = "size-4 rounded-none bg-red-500 align-top";

const tw = tailwindParity(
  classNames(
    ...SIZES.flatMap((size) =>
      TONES.flatMap((tone) => [false, true].map((ping) => statusDotVariants({ size, tone, ping }))),
    ),
    OVERRIDES,
  ),
);

// The wave's motion and fade, on ::before, besides what PSEUDO compares.
const pseudo = [...PSEUDO, "opacity", "willChange", "transform"];

type Kit = typeof CssStatusDot;
const make = (name: string, ui: (StatusDot: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssStatusDot),
  tw: ui(TwStatusDot),
});

const cases: Case[] = [
  ...SIZES.map((size) => make(size, (StatusDot) => <StatusDot size={size} />)),
  ...TONES.map((tone) => make(tone, (StatusDot) => <StatusDot tone={tone} />)),
  make("default", (StatusDot) => <StatusDot />),
  ...SIZES.map((size) =>
    make(`${size} with ping`, (StatusDot) => <StatusDot size={size} tone="good" ping />),
  ),
  make("named", (StatusDot) => <StatusDot tone="critical" label="Down" />),
  make("beside a label", (StatusDot) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <StatusDot tone="good" ping />
      Healthy
    </span>
  )),
  make("in a sentence", (StatusDot) => (
    <p style={{ fontSize: 20 }}>
      <StatusDot tone="warning" size="lg" /> Degraded
    </p>
  )),
  make("rendered as an i", (StatusDot) => <StatusDot render={<i />} tone="accent" />),
];

describe("Status Dot in Tailwind CSS v4 against status-dot.css", () => {
  test("every size and tone matches in the light theme", async () => {
    await tw.parity(cases, { pseudo });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", pseudo });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", pseudo });
  });

  test("and in forced colors, where the dot and its wave are the text color", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { pseudo });
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, { pseudo });
  });

  test("transitions and animations are the same", async () => {
    await tw.motion(cases);
  });

  test("the wave runs the same animation in both, and stops in both with reduced motion", async () => {
    const wave = (side: Element) => {
      const dot = side.querySelector("[data-slot=status-dot]");
      if (!dot) throw new Error("no dot");
      const style = getComputedStyle(dot, "::before");
      return [
        style.animationName,
        style.animationDuration,
        style.animationTimingFunction,
        style.animationIterationCount,
      ];
    };
    const ping = cases.filter((one) => one.name === "md with ping");
    const sides = async () => {
      const screen = await tw.mount(ping, { live: true });
      const row = screen.container.querySelector('[data-case="md with ping"]');
      const css = row?.querySelector('[data-side="css"]');
      const tailwind = row?.querySelector('[data-side="tw"]');
      if (!css || !tailwind) throw new Error("not rendered");
      return [wave(css), wave(tailwind)];
    };
    const [css, tailwind] = await sides();
    expect(css?.[0]).toBe("ow-status-dot-ping");
    expect(tailwind).toEqual(css);
    await setMedia("reduced-motion");
    await frame();
    const [stillCss, stillTailwind] = await sides();
    expect(stillCss?.[0]).toBe("none");
    expect(stillTailwind).toEqual(stillCss);
  });
});

describe("className on Status Dot in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(<TwStatusDot tone="good" className={OVERRIDES} />);
    const dot = screen.container.querySelector("[data-slot=status-dot]");
    if (!dot) throw new Error("not rendered");
    expectStyles(dot, {
      width: "16px",
      height: "16px",
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      verticalAlign: "top",
    });
  });

  test("statusDotVariants() output merges with a className, the user's last", () => {
    const merged = cn(statusDotVariants({ size: "sm", tone: "good" }), "size-4 bg-red-500");
    expect(merged).toContain("size-4");
    expect(merged).toContain("bg-red-500");
    expect(merged).not.toContain("size-(--_size)");
    expect(merged).not.toContain("bg-(color:--_color)");
  });
});
