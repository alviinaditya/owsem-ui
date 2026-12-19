import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Skeleton as CssSkeleton } from "../src/components/skeleton/index";
import { cn } from "../src/tailwind/lib/cn";
import { Skeleton as TwSkeleton } from "../src/tailwind/skeleton/index";
import {
  type SkeletonVariant,
  skeletonSlots,
  skeletonVariants,
} from "../src/tailwind/skeleton/skeleton-variants";
import { type Case, classNames, expectStyles, setMedia, tailwindParity } from "./parity";

// Skeleton in Tailwind CSS v4 (src/tailwind/skeleton) against skeleton.css.

const VARIANTS: SkeletonVariant[] = ["rect", "circle", "text"];
const OVERRIDES = "rounded-none bg-red-500 h-4 w-12 outline-red-500 animate-none";

const tw = tailwindParity(
  classNames(
    ...Object.values(skeletonSlots),
    ...VARIANTS.map((variant) => skeletonVariants({ variant })),
    OVERRIDES,
    "size-12",
  ),
);

type Kit = typeof CssSkeleton;
const make = (name: string, ui: (Skeleton: Kit) => ReactElement): Case => ({
  name,
  css: ui(CssSkeleton),
  tw: ui(TwSkeleton),
});

const cases: Case[] = [
  make("rect", (Skeleton) => <Skeleton />),
  make("rect with a width and a height", (Skeleton) => <Skeleton width={120} height="2rem" />),
  make("circle", (Skeleton) => <Skeleton variant="circle" />),
  make("circle with a width", (Skeleton) => <Skeleton variant="circle" width={24} />),
  make("circle in a taller flex row", (Skeleton) => (
    <div style={{ display: "flex", blockSize: 80, gap: 8 }}>
      <Skeleton variant="circle" />
      <Skeleton variant="circle" height={32} />
    </div>
  )),
  make("one text line", (Skeleton) => <Skeleton variant="text" />),
  make("three text lines in large text", (Skeleton) => (
    <div style={{ fontSize: 20, lineHeight: 1.6 }}>
      <Skeleton variant="text" lines={3} />
    </div>
  )),
  make("text with a width", (Skeleton) => <Skeleton variant="text" lines={2} width="60%" />),
  make("rendered as a div", (Skeleton) => <Skeleton render={<div />} />),
  make("a card: a circle beside two lines", (Skeleton) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Skeleton variant="circle" />
      <Skeleton variant="text" lines={2} style={{ flex: 1 }} />
    </div>
  )),
  make("in a sentence", (Skeleton) => (
    <p style={{ fontSize: 14 }}>
      Total <Skeleton variant="text" width="4em" style={{ display: "inline-grid" }} />
    </p>
  )),
];

describe("Skeleton in Tailwind CSS v4 against skeleton.css", () => {
  test("every shape matches in the light theme", async () => {
    await tw.parity(cases);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl" });
  });

  test("and in forced colors, where the transparent outline is the edge", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases);
  });

  test("and with reduced motion and more contrast", async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases);
  });

  test("more contrast draws the edge on a shape and on each text line", async () => {
    await setMedia("more-contrast");
    const screen = await render(
      <>
        <CssSkeleton />
        <CssSkeleton variant="circle" />
        <CssSkeleton variant="text" lines={2} />
      </>,
    );
    const drawn = [...screen.container.querySelectorAll("[data-slot^=skeleton]")].filter(
      (el) => getComputedStyle(el).backgroundColor !== "rgba(0, 0, 0, 0)",
    );
    expect(drawn).toHaveLength(4);
    for (const el of drawn) {
      expect(getComputedStyle(el).outlineColor).not.toBe("rgba(0, 0, 0, 0)");
    }
  });

  test("the pulse is the same: keyframes, duration, easing", async () => {
    await tw.motion(cases);
  });

  test("and with reduced motion neither pulses", async () => {
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});

describe("className on Skeleton in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(
      <>
        <TwSkeleton className={OVERRIDES} />
        <TwSkeleton variant="circle" className="size-12" />
      </>,
    );
    const [rect, circle] = screen.container.querySelectorAll("[data-slot=skeleton]");
    if (!rect || !circle) throw new Error("not rendered");
    expectStyles(rect, {
      borderTopLeftRadius: "0px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      height: "16px",
      width: "48px",
      outlineColor: "oklch(0.637 0.237 25.331)",
      animationName: "none",
    });
    expectStyles(circle, { width: "48px", height: "48px" });
  });

  test("skeletonVariants() output merges with a className, the user's last", () => {
    const merged = cn(skeletonVariants({ variant: "rect" }), "h-4 rounded-none");
    expect(merged).toContain("h-4");
    expect(merged).not.toContain("h-[40px]");
    expect(merged).not.toContain("rounded-(--ow-radius)");
    const circle = cn(skeletonVariants({ variant: "circle" }), "size-12");
    expect(circle).not.toContain("size-[40px]");
    const line = cn(skeletonSlots.line, "h-2");
    expect(line).not.toContain("h-(--_bar)");
  });
});
