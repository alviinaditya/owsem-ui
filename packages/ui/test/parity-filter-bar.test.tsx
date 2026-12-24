import type { ReactElement } from "react";
import { describe, test } from "vitest";
import { comboboxPopupVariants as cssPopup } from "../src/components/combobox/combobox-variants";
import { filterBarSlots as cssSlots } from "../src/components/filter-bar/filter-bar-variants";
import { FilterBar as CssFilterBar } from "../src/components/filter-bar/index";
import { popoverSlots as cssPopover } from "../src/components/popover/popover-variants";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { comboboxPopupVariants } from "../src/tailwind/combobox/combobox-variants";
import { filterBarSlots } from "../src/tailwind/filter-bar/filter-bar-variants";
import { FilterBar as TwFilterBar } from "../src/tailwind/filter-bar/index";
import { cn } from "../src/tailwind/lib/cn";
import { popoverSlots } from "../src/tailwind/popover/popover-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  expectStyles,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Filter Bar in Tailwind CSS v4 (src/tailwind/filter-bar, on Button's, Popover's, and Combobox's
// twins) against filter-bar.css. The panels open in a portal, so their two surfaces are drawn here
// by their classes.

const OVERRIDES = "rounded-none text-red-500 gap-0 h-10 border-2";

const panelClasses = cn(popoverSlots.popup, filterBarSlots.popup);
const innerClasses = cn(comboboxPopupVariants(), filterBarSlots.panel);
const candidates = classNames(
  ...Object.values(filterBarSlots),
  ...Object.values(buttonSlots),
  buttonVariants({ variant: "ghost", size: "sm" }),
  panelClasses,
  innerClasses,
  OVERRIDES,
);

const tw = tailwindParity(candidates, [BUTTON_RIPPLE]);

const props = [
  ...PROPS,
  "maxWidth",
  "maxHeight",
  "minWidth",
  "flexBasis",
  "flexShrink",
  "textOverflow",
  "borderInlineStartWidth",
  "borderInlineStartColor",
  "paddingInlineStart",
  "paddingInlineEnd",
  "fontVariantNumeric",
  "transitionProperty",
];

const fields = [
  {
    id: "status",
    label: "Status",
    type: "options" as const,
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
      </svg>
    ),
    options: ["To do", "In progress", "Done"],
    getValue: () => null,
  },
  { id: "due", label: "Due date", type: "date" as const, getValue: () => null },
];
const FILTERS = [
  { id: "a", field: "status", operator: "is" as const, value: ["To do", "In progress", "Done"] },
  { id: "b", field: "due", operator: "before" as const, value: ["2026-12-24"] },
];

const bar = (
  Kit: typeof CssFilterBar,
  { filters = FILTERS, chipClassName }: { filters?: typeof FILTERS; chipClassName?: string },
): ReactElement => (
  <div style={{ inlineSize: 420 }}>
    <Kit.Root fields={fields} defaultValue={filters}>
      <Kit.Add />
      <Kit.Chips>{(filter) => <Kit.Chip filter={filter} className={chipClassName} />}</Kit.Chips>
      <Kit.Clear />
    </Kit.Root>
  </div>
);

const surface = (popover: string, popup: string): ReactElement => (
  <div className={popover}>
    <div className={popup}>List</div>
  </div>
);

const cases: Case[] = [
  { name: "empty", css: bar(CssFilterBar, { filters: [] }), tw: bar(TwFilterBar, { filters: [] }) },
  { name: "filters", css: bar(CssFilterBar, {}), tw: bar(TwFilterBar, {}) },
  {
    name: "a user's class",
    css: bar(CssFilterBar, { chipClassName: OVERRIDES }),
    tw: bar(TwFilterBar, { chipClassName: OVERRIDES }),
  },
  {
    name: "panel",
    css: surface(`${cssPopover.popup} ${cssSlots.popup}`, `${cssPopup()} ${cssSlots.panel}`),
    tw: surface(panelClasses, innerClasses),
  },
];

const run = { props, pseudo: PSEUDO };

describe("Filter Bar in Tailwind CSS v4 against filter-bar.css", () => {
  test("every state and part matches in the light theme", async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and in a right-to-left page", async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("forced colors match", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("more contrast matches", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("hover and keyboard focus on the segments match", { timeout: 60_000 }, async () => {
    for (const slot of ["operator", "value", "remove"]) {
      const target = `[data-slot=filter-bar-${slot}]`;
      await tw.states(cases, "filters", "hover", { ...run, target });
      await tw.states(cases, "filters", "focus", { ...run, target });
    }
  });
});

describe("className on Filter Bar in Tailwind CSS v4", () => {
  test("a user's utilities beat the component's", async () => {
    const screen = await tw.mount([
      { name: "mine", css: <div />, tw: bar(TwFilterBar, { chipClassName: "h-10" }) },
    ]);
    const chip = screen.container.querySelector("[data-side=tw] [data-slot=filter-bar-chip]");
    expectStyles(chip as Element, { height: "40px" });
  });
});
