import { describe, test } from "vitest";
import { render } from "vitest-browser-react";
import { SearchInput as CssSearchInput } from "../src/components/search-input/search-input";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import {
  type InputSize,
  inputSlots,
  inputVariants,
  inputWrapperVariants,
} from "../src/tailwind/input/input-variants";
import { kbdSlots } from "../src/tailwind/kbd/kbd-variants";
import { SearchInput as TwSearchInput } from "../src/tailwind/search-input/search-input";
import {
  searchInputSlots,
  searchInputVariants,
} from "../src/tailwind/search-input/search-input-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  INPUT_RESIZE,
  PROPS,
  setMedia,
  tailwindParity,
} from "./parity";

// Search Input in Tailwind CSS v4 (src/tailwind/search-input) against search-input.css. It draws
// the Tailwind Input, IconButton, and Kbd.

const SIZES: InputSize[] = ["sm", "md", "lg"];
const OVERRIDES = "pe-2 bg-red-500 rounded-none";

const tw = tailwindParity(
  classNames(
    ...Object.values(searchInputSlots),
    ...SIZES.map((size) => searchInputVariants({ size })),
    ...Object.values(inputSlots),
    ...SIZES.flatMap((size) => [inputVariants({ size }), inputWrapperVariants({ size })]),
    ...Object.values(buttonSlots),
    ...SIZES.map((size) => buttonVariants({ variant: "ghost", size })),
    ...Object.values(kbdSlots),
    OVERRIDES,
  ),
  [
    INPUT_RESIZE,
    BUTTON_RIPPLE,
    {
      what: /^(top|right|bottom|left)$/,
      part: /button-ripple/,
      within: 0.02,
      reason:
        "The ripple is set from the pointer's fractional position, and layout rounds its edges to 1/64 px (0.0156), so a side can differ by that much.",
    },
  ],
);

// What the icons draw that PROPS leaves out, and the native look the input drops.
const props = [...PROPS, "fill", "stroke", "strokeWidth", "appearance"];

type Props = Partial<Parameters<typeof CssSearchInput>[0]>;
const make = (name: string, more: Props = {}): Case => ({
  name,
  css: <CssSearchInput aria-label="Search" {...more} />,
  tw: <TwSearchInput aria-label="Search" {...more} />,
});

const cases: Case[] = [
  ...SIZES.flatMap((size) => [
    make(`${size} empty`, { size, placeholder: "Search the docs" }),
    make(`${size} value`, { size, defaultValue: "owsem" }),
    make(`${size} shortcut`, { size, shortcut: "⌘K", placeholder: "Search the docs" }),
  ]),
  make("long shortcut", { shortcut: "Ctrl K", placeholder: "Search everything in the docs" }),
  make("value hides the shortcut", { shortcut: "/", defaultValue: "a" }),
  make("no icon", { startIcon: null, defaultValue: "owsem" }),
  make("invalid", { "aria-invalid": "true", defaultValue: "??" }),
  make("disabled", { disabled: true, defaultValue: "owsem", shortcut: "/" }),
  make("read-only", { readOnly: true, defaultValue: "owsem" }),
  make("size from an outer part", { "data-size": "lg", defaultValue: "owsem" }),
  make("in a larger font", { style: { fontSize: 20 }, shortcut: "/" }),
];

describe("Search Input in Tailwind CSS v4 against search-input.css", () => {
  test("every size, end part, and state matches in the light theme", async () => {
    await tw.parity(cases, { props });
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { theme: "dark", props });
  });

  test("and in a right-to-left page, where the icon and the end part swap sides", async () => {
    await tw.parity(cases, { dir: "rtl", props });
  });

  test("the field's tint deepens with the pointer on the field or on the clear button", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md value", "invalid", "read-only"]) {
      await tw.states(cases, name, "hover", { target: "input", props });
    }
    for (const name of ["md value", "invalid"]) {
      await tw.states(cases, name, "hover", { target: "button", props });
    }
  });

  test("keyboard focus draws the ring on the field and on the clear button", {
    timeout: 60_000,
  }, async () => {
    for (const name of ["md value", "sm value", "invalid"]) {
      await tw.states(cases, name, "focus", { target: "input", props });
      await tw.states(cases, name, "focus", { target: "button", props });
    }
    await tw.states(cases, "md shortcut", "focus", { target: "input", props });
  });

  test("a held clear button matches", { timeout: 60_000 }, async () => {
    await tw.states(cases, "md value", "held", { target: "button", props });
  });

  test("forced colors match", { timeout: 60_000 }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
    await tw.states(cases, "md value", "focus", { target: "button", props });
  });

  test("more contrast brings the field's edge back", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("reduced motion matches", async () => {
    await setMedia("reduced-motion");
    await tw.parity(cases, { props });
  });

  test("transitions and animations are the same: name, duration, easing", async () => {
    await tw.motion(cases);
  });
});

describe("className on Search Input in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's on the input", async () => {
    tw.load();
    const screen = await render(<TwSearchInput aria-label="Search" className={OVERRIDES} />);
    const input = screen.container.querySelector("input");
    if (!input) throw new Error("not rendered");
    expectStyles(input, {
      paddingRight: "8px",
      backgroundColor: "oklch(0.637 0.237 25.331)",
      borderTopLeftRadius: "0px",
    });
  });
});
