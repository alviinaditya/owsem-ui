import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import {
  EventCalendar as CssCalendar,
  type EventCalendarEvent,
} from "../src/components/event-calendar/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { eventCalendarSlots } from "../src/tailwind/event-calendar/event-calendar-variants";
import { EventCalendar as TwCalendar } from "../src/tailwind/event-calendar/index";
import { popoverSlots } from "../src/tailwind/popover/popover-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  measureFrom,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";
import { settle } from "./raf-counter";

// Event Calendar in Tailwind CSS v4 (src/tailwind/event-calendar, with Button's and Popover's)
// against event-calendar.css and theirs.

interface Item extends EventCalendarEvent {
  title: string;
  tone?: string;
}

const d = (day: number, hour = 0) => new Date(2026, 11, day, hour);
const EVENTS: Item[] = [
  { id: "a", date: d(9), allDay: true, title: "Checkout", tone: "var(--ow-accent)" },
  { id: "b", date: d(9, 14), title: "Review" },
  { id: "c", date: d(9, 9), title: "Planning" },
  { id: "e", date: d(9), allDay: true, title: "Retries", tone: "var(--ow-good)" },
  { id: "g", date: d(16, 11), title: "Offline queue", tone: "var(--ow-critical)" },
];

const tw = tailwindParity(
  classNames(
    ...Object.values(eventCalendarSlots),
    ...Object.values(buttonSlots),
    ...Object.values(popoverSlots),
    buttonVariants({ variant: "secondary", size: "sm" }),
    buttonVariants({ variant: "ghost", size: "sm" }),
  ),
  [
    BUTTON_RIPPLE,
    {
      what: /^right$/,
      part: /event-calendar-marker/,
      within: 0.01,
      reason: "The marker's edges are measured boxes: Firefox rounds each side's on its own.",
    },
    {
      what: /^box x$/,
      part: /popover/,
      within: 1,
      reason: "Each side's list is placed from its own day, at another fraction of a pixel.",
    },
    {
      what: /Radius$|^(width|height|top|bottom|left|right)$|^box /,
      part: /^\d+ div event-calendar-(goo|blob)$/,
      within: 0.3,
      reason: "Each side's goo springs stop on their own, a fraction of a pixel apart.",
    },
    {
      what: /^transform$/,
      part: /^\d+ div event-calendar-blob$/,
      reason: "The same springs place each goo shape; the script writes it, not a style of a side.",
    },
  ],
);

const props = [...PROPS, "gridTemplateColumns", "gridTemplateRows", "fontVariantNumeric"];
const pseudo = [...PSEUDO, "borderTopWidth", "borderTopStyle", "borderTopColor", "opacity"];
const run = { props, pseudo };

type Kit = typeof CssCalendar;

function calendar(Kit: Kit, rest: { view?: "week"; readOnly?: boolean }): ReactElement {
  return (
    <Kit.Root
      events={EVENTS}
      getLabel={(e) => e.title}
      getTone={(e) => e.tone}
      today={d(16)}
      view={rest.view}
      onEventMove={rest.readOnly ? undefined : () => {}}
    />
  );
}

const make = (name: string, rest: Parameters<typeof calendar>[1] = {}): Case => ({
  name,
  css: calendar(CssCalendar, rest),
  tw: calendar(TwCalendar, rest),
});

const cases = [
  make("month"),
  make("week", { view: "week" }),
  make("read only", { readOnly: true }),
];
const month = [cases[0] as Case];
const part = (slot: string) => ({ ...run, target: `[data-slot=${slot}]` });

/** Picks the event up with a key, and waits for the face and the goo to settle. */
async function carry(side: Element) {
  const chip = side.querySelector<HTMLElement>('[data-event-id="g"]');
  chip?.focus();
  chip?.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
  await settle({ maxMs: 5000 });
  // Only one side can have the focus; neither keeps it.
  chip?.blur();
}

describe("Event Calendar in Tailwind CSS v4 against event-calendar.css", () => {
  test("every view matches in the light theme", { timeout: 60_000 }, async () => {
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

  test("a carried event, its face and the goo under it", { timeout: 60_000 }, async () => {
    await tw.parity(month, { ...run, prepare: carry });
  });

  test("hover and focus on the parts", { timeout: 60_000 }, async () => {
    for (const state of ["hover", "focus"] as const) {
      await tw.states(month, "month", state, part("event-calendar-event"));
      await tw.states(month, "month", state, part("event-calendar-more"));
      await tw.states(month, "month", state, part("event-calendar-view"));
    }
  });

  test("transitions and animations match", async () => {
    await tw.motion(cases);
  });

  test("the list of a full day", { timeout: 60_000 }, async () => {
    const { container } = await tw.mount(month);
    const sides = ["css", "tw"].map(
      (side) => container.querySelector(`[data-side="${side}"]`) as Element,
    );
    const parts = [];
    for (const side of sides) {
      const more = side.querySelector('[data-slot="event-calendar-more"]') as HTMLElement;
      await userEvent.click(more);
      const panel = () => document.querySelector('[data-slot="event-calendar-popover"]');
      await expect.poll(panel).not.toBeNull();
      await settle();
      parts.push(measureFrom(more, panel() as Element, props, pseudo));
      await userEvent.keyboard("{Escape}");
      await expect.poll(panel).toBeNull();
    }
    tw.expectParts("list", parts[0] ?? [], parts[1] ?? []);
  });
});
