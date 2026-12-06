import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { Textarea as CssTextarea } from "../src/components/textarea/textarea";
import {
  type InputSize,
  inputSlots,
  inputVariants,
  inputWrapperVariants,
} from "../src/tailwind/input/input-variants";
import { cn } from "../src/tailwind/lib/cn";
import { Textarea as TwTextarea } from "../src/tailwind/textarea/textarea";
import { textareaSlots, textareaVariants } from "../src/tailwind/textarea/textarea-variants";
import {
  type Case,
  classNames,
  expectStyles,
  INPUT_RESIZE,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Textarea in Tailwind CSS v4 (src/tailwind/textarea) against textarea.css. It draws the Tailwind
// Input, which renders the textarea.

const SIZES: InputSize[] = ["sm", "md", "lg"];
const OVERRIDES = "min-h-0 max-h-none h-40 resize-none bg-red-500 px-8";

const tw = tailwindParity(
  classNames(
    ...Object.values(textareaSlots),
    ...Object.values(inputSlots),
    ...SIZES.flatMap((size) => [
      inputVariants({ size }),
      inputWrapperVariants({ size }),
      textareaVariants({ size }),
    ]),
    OVERRIDES,
  ),
  [INPUT_RESIZE],
);

// What a textarea draws that PROPS leaves out: its ceiling and how it sizes to its text.
const props = [...PROPS, "maxHeight", "fieldSizing", "overflowY"];

const make = (name: string, ui: (Textarea: typeof CssTextarea) => ReactElement): Case => ({
  name,
  css: ui(CssTextarea),
  tw: ui(TwTextarea),
});

const LINES = "one\ntwo\nthree\nfour\nfive\nsix";

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`${size} empty`, (Textarea) => <Textarea size={size} aria-label="Bio" />),
    make(`${size} placeholder`, (Textarea) => (
      <Textarea size={size} aria-label="Bio" placeholder="A line or two" />
    )),
    make(`${size} grown`, (Textarea) => (
      <Textarea size={size} aria-label="Bio" defaultValue={"one\ntwo\nthree\nfour"} />
    )),
  ]),
  make("min rows", (Textarea) => <Textarea aria-label="Bio" minRows={5} />),
  make("max rows", (Textarea) => <Textarea aria-label="Bio" maxRows={4} defaultValue={LINES} />),
  make("min and max rows", (Textarea) => (
    <Textarea aria-label="Bio" minRows={2} maxRows={3} defaultValue={LINES} />
  )),
  make("rows set", (Textarea) => <Textarea aria-label="Bio" rows={6} />),
  make("invalid", (Textarea) => <Textarea aria-label="Bio" aria-invalid="true" />),
  make("disabled", (Textarea) => <Textarea aria-label="Bio" disabled defaultValue="Locked" />),
  make("read-only", (Textarea) => <Textarea aria-label="Bio" readOnly defaultValue="Kept" />),
  make("size from an outer part", (Textarea) => <Textarea aria-label="Bio" data-size="lg" />),
];

describe("Textarea in Tailwind CSS v4 against textarea.css", () => {
  test("every size, row limit, and state matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("hover deepens the tint, except when invalid, disabled, or read-only", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md empty", "invalid", "disabled", "read-only"]) {
      await tw.states(cases, name, "hover", { target: "textarea", props });
    }
  });

  test("keyboard focus draws the ring", { timeout: 60_000 }, async () => {
    for (const name of ["md empty", "invalid"]) {
      await tw.states(cases, name, "focus", { target: "textarea", props });
    }
  });

  test("forced colors match: the edge, invalid thicker, disabled gray", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
  });

  test("more contrast brings the edge back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });
});

describe("className on Textarea in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    tw.load();
    const screen = await render(<TwTextarea aria-label="Bio" maxRows={2} className={OVERRIDES} />);
    const area = screen.container.querySelector("textarea");
    if (!area) throw new Error("not rendered");
    expectStyles(area, {
      minHeight: "0px",
      maxHeight: "none",
      height: "160px",
      resize: "none",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      paddingLeft: "32px",
    });
  });

  test("textareaVariants() merges Input's classes with its own, the rows last", () => {
    const merged = cn(textareaVariants({ size: "sm" }), "min-h-0");
    expect(merged).toContain("min-h-0");
    expect(merged).not.toContain("min-h-(--_min-h)");
    expect(merged).toContain(
      "[&:where(textarea)]:[--_min-h:calc(2_*_var(--_py)_+_var(--_min-rows)_*_1lh)]",
    );
    expect(merged).not.toContain("[&:where(textarea)]:[--_min-h:calc(2_*_var(--_py)_+_2lh)]");
  });
});
