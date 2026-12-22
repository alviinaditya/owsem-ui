import type { ReactElement } from "react";
import { describe, test } from "vitest";
import { DatePicker as CssDatePicker } from "../src/components/date-picker/index";
import { DateRangePicker as CssRangePicker } from "../src/components/date-range-picker/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import {
  type DatePickerSize,
  datePickerSlots,
  datePickerTriggerVariants,
} from "../src/tailwind/date-picker/date-picker-variants";
import { DatePicker as TwDatePicker } from "../src/tailwind/date-picker/index";
import { DateRangePicker as TwRangePicker } from "../src/tailwind/date-range-picker/index";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// The pickers' fields in Tailwind CSS v4 against date-picker.css. Their popups hold Popover and
// Calendar, which have parity tests of their own.

const SIZES: DatePickerSize[] = ["sm", "md", "lg"];
const DATE = new Date(2025, 2, 6);

const tw = tailwindParity(
  classNames(
    ...Object.values(datePickerSlots),
    ...Object.values(buttonSlots),
    ...SIZES.flatMap((size) => [
      datePickerTriggerVariants({ size }),
      buttonVariants({ variant: "ghost", size }),
    ]),
  ),
  [BUTTON_RIPPLE],
);

const run = { props: [...PROPS, "textOverflow", "fontVariantNumeric"], pseudo: PSEUDO };

const make = (
  name: string,
  view: (date: typeof CssDatePicker, range: typeof CssRangePicker) => ReactElement,
): Case => ({
  name,
  css: view(CssDatePicker, CssRangePicker),
  tw: view(TwDatePicker, TwRangePicker),
});

const cases: Case[] = [
  ...SIZES.map((size) =>
    make(size, ({ Root }) => <Root size={size} aria-label="Day" defaultValue={DATE} clearable />),
  ),
  make("placeholder", ({ Root }) => <Root />),
  make("disabled", ({ Root }) => <Root disabled defaultValue={DATE} />),
  make("read only", ({ Root }) => <Root readOnly defaultValue={DATE} />),
  make("invalid", ({ Root, Trigger }) => (
    <Root>
      <Trigger aria-invalid="true" />
    </Root>
  )),
  make("range", (_, { Root }) => (
    <Root clearable defaultValue={{ start: DATE, end: new Date(2025, 2, 19) }} />
  )),
];

const trigger = { ...run, target: "[data-slot$=-trigger]" };

describe("The date pickers' fields in Tailwind CSS v4 against date-picker.css", () => {
  test("every size and state matches, light and dark", async () => {
    await tw.parity(cases, run);
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and right to left, in forced colors, and with more contrast", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
    await setMedia("more-contrast");
    await tw.parity(cases, run);
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("hover and focus on the field", { timeout: 60_000 }, async () => {
    for (const name of ["md", "read only", "invalid"]) {
      await tw.states(cases, name, "hover", trigger);
      await tw.states(cases, name, "focus", trigger);
    }
  });

  test("transitions and animations match, also with reduced motion", async () => {
    await tw.motion(cases);
    await setMedia("reduced-motion");
    await tw.motion(cases);
  });
});
