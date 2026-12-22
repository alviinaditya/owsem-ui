import type { ReactElement } from "react";
import { describe, test } from "vitest";
import { Calendar as CssCalendar } from "../src/components/calendar/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import {
  type CalendarSize,
  calendarSlots,
  calendarVariants,
} from "../src/tailwind/calendar/calendar-variants";
import { Calendar as TwCalendar } from "../src/tailwind/calendar/index";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Calendar in Tailwind CSS v4 (src/tailwind/calendar, with Button's ghost) against calendar.css
// and button.css.

const SIZES: CalendarSize[] = ["sm", "md", "lg"];
const MONTH = new Date(2025, 2, 1);
const RANGE = { start: new Date(2025, 2, 6), end: new Date(2025, 2, 19) };

const tw = tailwindParity(
  classNames(
    ...Object.values(calendarSlots),
    ...Object.values(buttonSlots),
    ...SIZES.flatMap((size) => [
      calendarVariants({ size }),
      buttonVariants({ variant: "ghost", size }),
    ]),
  ),
  [BUTTON_RIPPLE],
);

const props = [...PROPS, "gridTemplateColumns", "clipPath", "fontVariantNumeric"];
const pseudo = [...PSEUDO, "borderTopWidth", "borderTopStyle", "borderTopColor"];
const run = { props, pseudo };

type Kit = typeof CssCalendar;
const css: Kit = CssCalendar;
const twind: Kit = TwCalendar;

const make = (name: string, view: (kit: Kit) => ReactElement): Case => ({
  name,
  css: view(css),
  tw: view(twind),
});

const cases: Case[] = [
  ...SIZES.map((size) => make(size, ({ Root }) => <Root size={size} defaultMonth={MONTH} />)),
  make("single", ({ Root }) => <Root defaultValue={RANGE.start} />),
  make("range", ({ Root }) => <Root mode="range" defaultValue={RANGE} />),
  make("disabled days", ({ Root }) => (
    <Root defaultMonth={MONTH} min={RANGE.start} isDateDisabled={(d) => d.getDay() === 0} />
  )),
  make("disabled", ({ Root }) => <Root defaultValue={RANGE.start} disabled />),
  make("read only", ({ Root }) => <Root defaultValue={RANGE.start} readOnly />),
  make("no outside days", ({ Root }) => <Root defaultMonth={MONTH} showOutsideDays={false} />),
];

const selected = { ...run, target: "[data-selected]" };
const plain = {
  ...run,
  target: "[data-slot=calendar-day]:not([data-selected], [data-outside], [data-disabled])",
};

describe("Calendar in Tailwind CSS v4 against calendar.css", () => {
  test("every size and state matches in the light theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and right to left", { timeout: 60_000 }, async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("and in forced colors", { timeout: 60_000 }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("and with reduced motion and more contrast", { timeout: 60_000 }, async () => {
    await setMedia("reduced-motion");
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("hover, press, and focus on a day", { timeout: 60_000 }, async () => {
    for (const state of ["hover", "held", "focus"] as const) {
      await tw.states(cases, "md", state, plain);
      await tw.states(cases, "single", state, selected);
    }
  });

  test("transitions and animations match", async () => {
    await tw.motion(cases);
  });
});
