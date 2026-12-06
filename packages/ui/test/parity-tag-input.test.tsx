import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { Field as CssField } from "../src/components/field/index";
import { TagInput as CssTagInput } from "../src/components/tag-input/index";
import { fieldSlots } from "../src/tailwind/field/field-variants";
import { Field as TwField } from "../src/tailwind/field/index";
import { cn } from "../src/tailwind/lib/cn";
import { TagInput as TwTagInput } from "../src/tailwind/tag-input/index";
import {
  type TagInputSize,
  tagInputSlots,
  tagInputVariants,
} from "../src/tailwind/tag-input/tag-input-variants";
import { type Case, classNames, frame, PROPS, setMedia, tailwindParity } from "./parity";

// Tag Input in Tailwind CSS v4 (src/tailwind/tag-input) against tag-input.css, and Field's twin
// around it in one case.

const SIZES: TagInputSize[] = ["sm", "md", "lg"];
const OVERRIDES = "rounded-none bg-red-500 text-red-500 text-sm gap-0 p-1 cursor-default";

const candidates = classNames(
  ...Object.values(tagInputSlots),
  ...Object.values(fieldSlots),
  ...SIZES.map((size) => tagInputVariants({ size })),
  OVERRIDES,
);
const tw = tailwindParity(candidates);
const twMotion = tailwindParity(candidates, [
  { what: /^box /, reason: "A transition or a shake in progress is measured part way." },
]);

// What these parts draw that PROPS leaves out.
const props = [
  ...PROPS,
  "flexWrap",
  "flexBasis",
  "maxWidth",
  "textOverflow",
  "whiteSpace",
  "willChange",
  "clipPath",
  "pointerEvents",
  "marginBlockStart",
  "paddingInlineEnd",
  "strokeWidth",
  "animationName",
  "animationDuration",
  "animationTimingFunction",
  "transitionProperty",
  "transitionDuration",
  "transitionTimingFunction",
];

type Kit = { TagInput: typeof CssTagInput; Field: typeof CssField };
const css: Kit = { TagInput: CssTagInput, Field: CssField };
const twind: Kit = { TagInput: TwTagInput, Field: TwField };

const TAGS = ["Design", "Research"];
const MANY = ["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta"];

const make = (name: string, ui: (kit: Kit) => ReactElement): Case => ({
  name,
  // A box around it, so a message under the field is measured too.
  css: <div>{ui(css)}</div>,
  tw: <div>{ui(twind)}</div>,
});

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`${size} chips`, ({ TagInput }) => (
      <TagInput size={size} aria-label="Tags" defaultValue={TAGS} placeholder="Add a tag" />
    )),
    make(`${size} empty`, ({ TagInput }) => (
      <TagInput size={size} aria-label="Tags" placeholder="Add a tag" />
    )),
  ]),
  make("wrapping", ({ TagInput }) => <TagInput aria-label="Tags" defaultValue={MANY} />),
  make("long tag", ({ TagInput }) => (
    <TagInput
      aria-label="Tags"
      defaultValue={["A tag so long that it has to be cut at the end of the field"]}
    />
  )),
  make("disabled", ({ TagInput }) => <TagInput aria-label="Tags" disabled defaultValue={TAGS} />),
  make("read only", ({ TagInput }) => <TagInput aria-label="Tags" readOnly defaultValue={TAGS} />),
  make("invalid", ({ TagInput }) => <TagInput aria-label="Tags" invalid defaultValue={TAGS} />),
  make("rejected", ({ TagInput }) => (
    <TagInput aria-label="Tags" validate={() => "Not this one"} defaultValue={TAGS} />
  )),
  make("rejected in a Field", ({ TagInput, Field }) => (
    <Field.Root>
      <Field.Label>Topics</Field.Label>
      <TagInput validate={() => "Not this one"} defaultValue={TAGS} />
    </Field.Root>
  )),
  make("a user's class", ({ TagInput }) => (
    <TagInput aria-label="Tags" className={OVERRIDES} defaultValue={TAGS} />
  )),
  make("starting", ({ TagInput }) => <TagInput aria-label="Tags" defaultValue={TAGS} />),
  make("duplicate", ({ TagInput }) => <TagInput aria-label="Tags" defaultValue={TAGS} />),
];

// The states the component sets on its own, put on by hand (or typed) on both sides alike.
const mark = async (side: Element) => {
  const name = side.closest("[data-case]")?.getAttribute("data-case") ?? "";
  const chip = side.querySelector("[data-slot=tag-input-chip]");
  if (name === "starting") {
    chip?.setAttribute("data-entering", "");
    chip?.setAttribute("data-starting-style", "");
  }
  if (name === "duplicate") chip?.setAttribute("data-duplicate", "");
  if (name.startsWith("rejected")) {
    const input = side.querySelector<HTMLInputElement>("[data-slot=tag-input-input]");
    if (input) await userEvent.type(input, "x{Enter}");
    input?.blur();
  }
  await frame();
};

const run = { props, prepare: mark };

describe("Tag Input in Tailwind CSS v4 against tag-input.css", () => {
  test("every size, state, and part matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("hover deepens the tint, except when invalid or disabled", { timeout: 60_000 }, async () => {
    for (const name of ["md chips", "invalid", "disabled", "read only"]) {
      await tw.states(cases, name, "hover", { ...run, target: "[data-slot=tag-input]" });
    }
    await tw.states(cases, "md chips", "hover", {
      ...run,
      target: "[data-slot=tag-input-chip-remove]",
    });
  });

  test("keyboard focus in the input rings the field", { timeout: 60_000 }, async () => {
    for (const name of ["md chips", "invalid", "sm empty"]) {
      await tw.states(cases, name, "focus", { ...run, target: "[data-slot=tag-input-input]" });
    }
  });

  test("a held remove button takes the pressed fill", { timeout: 60_000 }, async () => {
    await tw.states(cases, "md chips", "held", {
      ...run,
      target: "[data-slot=tag-input-chip-remove]",
    });
  });

  test("forced colors match: the edge, invalid thicker, disabled gray", {
    timeout: 60_000,
  }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
    await tw.states(cases, "md chips", "focus", { ...run, target: "[data-slot=tag-input-input]" });
  });

  test("more contrast brings the edges back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, run);
  });

  test("transitions and animations are the same: the chips, the shake", async () => {
    await twMotion.motion(cases, { prepare: mark });
    await setMedia("reduced-motion");
    await twMotion.motion(cases, { prepare: mark });
  });
});

describe("className on Tag Input in Tailwind CSS v4", () => {
  test("tagInputVariants() output merges with a className, the user's last", () => {
    const merged = cn(tagInputVariants({ size: "sm" }), "rounded-none p-1 text-lg");
    expect(merged).toContain("rounded-none");
    expect(merged).not.toContain("rounded-(--_radius)");
    expect(merged).not.toContain("p-(--_inset)");
    expect(merged).not.toContain("text-[0.8125rem]");
  });
});
