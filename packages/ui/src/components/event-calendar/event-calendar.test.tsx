import { createRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { EventCalendar, type EventCalendarEvent, type EventCalendarRootProps } from "./index";

interface Item extends EventCalendarEvent {
  title: string;
  tone?: string;
}

const d = (day: number, hour = 0, minute = 0, month = 11) =>
  new Date(2026, month, day, hour, minute);

const EVENTS: Item[] = [
  { id: "a", date: d(9), allDay: true, title: "Checkout", tone: "var(--ow-accent)" },
  { id: "b", date: d(9, 14, 0), title: "Review" },
  { id: "c", date: d(9, 9, 30), title: "Planning" },
  { id: "e", date: d(9), allDay: true, title: "Retries" },
  { id: "f", date: d(9), allDay: true, title: "Empty states" },
  { id: "g", date: d(16, 11, 15), title: "Offline queue" },
];

type Props = Partial<EventCalendarRootProps<Item>>;

function Demo(props: Props) {
  return (
    <div style={{ inlineSize: 800 }}>
      <EventCalendar.Root
        events={EVENTS}
        getLabel={(e) => e.title}
        getTone={(e) => e.tone}
        today={d(16)}
        aria-label="Team calendar"
        onEventMove={() => {}}
        {...props}
      />
    </div>
  );
}

/** Keeps what moves, as an app does. */
function Stateful({ log, ...props }: Props & { log?: (move: unknown) => void }) {
  const [events, setEvents] = useState(EVENTS);
  return (
    <Demo
      events={events}
      onEventMove={(move) => {
        log?.(move);
        setEvents((now) => now.map((e) => (e.id === move.id ? { ...e, date: move.to } : e)));
      }}
      {...props}
    />
  );
}

const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const slot = (name: string) => `[data-slot="${name}"]`;
const day = (date: string) => q(`${slot("event-calendar-day")}[data-date="${date}"]`);
const dayName = (date: string) =>
  day(date).querySelector(slot("event-calendar-day-name"))?.textContent;
const names = (date: string) =>
  [...day(date).querySelectorAll(slot("event-calendar-event"))].map((el) => el.textContent);
const chip = (id: string) => q(`${slot("event-calendar-day")} [data-event-id="${id}"]`);
const title = () => q(slot("event-calendar-title")).textContent;
const status = () => q(slot("event-calendar-status")).textContent;
const button = (name: string) => {
  const el = all("button").find((b) => (b.getAttribute("aria-label") ?? b.textContent) === name);
  if (!el) throw new Error(`no button ${name}`);
  return el;
};

describe("Event Calendar", () => {
  test("draws a named grid of the month's weeks, with column headers and labelled days", async () => {
    await render(<Demo />);
    const grid = q('[role="grid"]');
    expect(grid.getAttribute("aria-label")).toBe("December 2026");
    expect(q('[role="region"]').getAttribute("aria-label")).toBe("Team calendar");
    expect(title()).toBe("December 2026");
    expect(all('[role="columnheader"]').map((el) => el.textContent)).toEqual([
      "Sun",
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
    ]);
    // 29 Nov to 2 Jan.
    expect(all(slot("event-calendar-week"))).toHaveLength(5);
    expect(all('[role="gridcell"]')).toHaveLength(35);
    expect(dayName("2026-12-09")).toBe("Wednesday, December 9, 2026, 5 events");
    expect(dayName("2026-12-16")).toBe("Wednesday, December 16, 2026, 1 event");
    expect(dayName("2026-12-17")).toBe("Thursday, December 17, 2026");
    expect(day("2026-11-29").hasAttribute("data-outside")).toBe(true);
    expect(day("2026-12-16").querySelector('[aria-current="date"]')?.textContent).toBe(
      "16Wednesday, December 16, 2026, 1 event",
    );
  });

  test("a month takes the weeks it has, five or six", async () => {
    const view = await render(<Demo date={d(1, 0, 0, 7)} />); // August 2026 starts on a Saturday.
    expect(all(slot("event-calendar-week"))).toHaveLength(6);
    await view.rerender(<Demo date={new Date(2026, 1, 1)} />); // February 2026 is four weeks.
    expect(all(slot("event-calendar-week"))).toHaveLength(4);
  });

  test("timed events come first by time, then the rest as given, and past three go behind +N", async () => {
    await render(<Demo />);
    expect(names("2026-12-09")).toEqual(["Planning", "Review", "Checkout"]);
    expect(chip("c").getAttribute("aria-label")).toBe("Planning, 9:30 AM");
    expect(chip("a").getAttribute("aria-label")).toBe("Checkout");
    const more = q(slot("event-calendar-more"));
    expect(more.textContent).toBe("+2 more");
    expect(more.getAttribute("aria-label")).toBe("2 more on Wednesday, December 9, 2026");
  });

  test("starts the week on the locale's day, or the one asked for", async () => {
    const view = await render(<Demo locale="en-GB" />);
    expect(q('[role="columnheader"]').textContent).toBe("Mon");
    await view.rerender(<Demo weekStartsOn={6} />);
    expect(q('[role="columnheader"]').textContent).toBe("Sat");
    expect(all('[role="gridcell"]')[0]?.getAttribute("data-date")).toBe("2026-11-28");
  });

  test("moves by month, and by week in the week view, and back to today", async () => {
    const onDateChange = vi.fn();
    await render(<Demo onDateChange={onDateChange} />);
    await userEvent.click(button("Next month"));
    expect(title()).toBe("January 2027");
    expect(onDateChange).toHaveBeenLastCalledWith(d(1, 0, 0, 12));
    await userEvent.click(button("Previous month"));
    expect(title()).toBe("December 2026");
    await userEvent.click(button("Today"));
    await userEvent.click(button("Week"));
    expect(title()).toBe("Dec 13 – 19, 2026");
    await userEvent.click(button("Next week"));
    await userEvent.click(button("Next week"));
    expect(title()).toBe("Dec 27, 2026 – Jan 2, 2027");
    await userEvent.click(button("Previous week"));
    expect(title()).toBe("Dec 20 – 26, 2026");
  });

  test("the switch presses the view, and the other weeks close and are inert", async () => {
    const onViewChange = vi.fn();
    await render(<Demo onViewChange={onViewChange} />);
    expect(button("Month").getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(button("Month"));
    expect(button("Month").getAttribute("aria-pressed")).toBe("true");
    expect(onViewChange).not.toHaveBeenCalled();
    await userEvent.click(button("Week"));
    expect(onViewChange).toHaveBeenLastCalledWith("week");
    const rows = all(slot("event-calendar-week"));
    expect(rows.filter((row) => !row.inert)).toHaveLength(1);
    expect(rows.filter((row) => row.getAttribute("aria-hidden") === "true")).toHaveLength(4);
    expect(q(slot("event-calendar-views")).hasAttribute("data-marked")).toBe(true);
    expect(q(slot("event-calendar-marker")).dataset.direction).toBe("right");
  });

  test("the week view lists every event of a day", async () => {
    await render(<Demo view="week" date={d(9)} />);
    expect(names("2026-12-09")).toHaveLength(5);
    expect(document.querySelector(slot("event-calendar-more"))).toBeNull();
  });

  test("keeps a controlled date and view until the app changes them", async () => {
    const onDateChange = vi.fn();
    await render(<Demo date={d(16)} view="month" onDateChange={onDateChange} />);
    await userEvent.click(button("Next month"));
    await userEvent.click(button("Week"));
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(title()).toBe("December 2026");
  });

  test("parts rebuild the header, and take class, ref, and render", async () => {
    const root = createRef<HTMLDivElement>();
    const header = createRef<HTMLDivElement>();
    const grid = createRef<HTMLDivElement>();
    await render(
      <EventCalendar.Root ref={root} events={[]} getLabel={() => ""} className="mine" today={d(16)}>
        <EventCalendar.Header ref={header} className="head">
          {/* biome-ignore lint/a11y/useHeadingContent: Title fills it */}
          <EventCalendar.Title render={<h3 />} className="name" />
          <span>Toolbar</span>
          <EventCalendar.Today className="now">Now</EventCalendar.Today>
          <EventCalendar.Previous aria-label="Back" />
          <EventCalendar.Next />
          <EventCalendar.Views />
        </EventCalendar.Header>
        <EventCalendar.Grid ref={grid} className="days" />
      </EventCalendar.Root>,
    );
    expect(root.current?.classList.contains("mine")).toBe(true);
    expect(root.current?.classList.contains("ow-event-calendar")).toBe(true);
    expect(root.current?.dataset.slot).toBe("event-calendar");
    expect(root.current?.getAttribute("aria-label")).toBe("Calendar");
    expect(header.current?.className).toBe("ow-event-calendar__header head");
    expect(grid.current?.className).toBe("ow-event-calendar__grid days");
    expect(q("h3").textContent).toBe("December 2026");
    expect(button("Now").dataset.slot).toBe("event-calendar-today");
    expect(button("Back").dataset.slot).toBe("event-calendar-previous");
  });

  test("every label can be replaced", async () => {
    await render(
      <Demo
        labels={{
          today: "Hari ini",
          previousMonth: "Bulan sebelumnya",
          nextMonth: "Bulan berikutnya",
          month: "Bulan",
          week: "Minggu",
          more: (n) => `+${n} lagi`,
          dayLabel: (day, n) => `${day}: ${n}`,
          eventRole: "acara",
          instructions: "Spasi untuk mengangkat.",
        }}
        locale="id-ID"
      />,
    );
    expect(button("Hari ini")).toBeTruthy();
    expect(button("Minggu")).toBeTruthy();
    expect(title()).toBe("Desember 2026");
    expect(q(slot("event-calendar-more")).textContent).toBe("+2 lagi");
    expect(chip("g").getAttribute("aria-roledescription")).toBe("acara");
    expect(
      document.getElementById(chip("g").getAttribute("aria-describedby") ?? "")?.textContent,
    ).toBe("Spasi untuk mengangkat.");
  });

  test("without onEventMove the events are read only, named but not tab stops", async () => {
    await render(<Demo onEventMove={undefined} />);
    const el = chip("g");
    expect(el.getAttribute("role")).toBe("group");
    expect(el.tabIndex).toBe(-1);
    expect(el.getAttribute("aria-label")).toBe("Offline queue, 11:15 AM");
    el.focus();
    el.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(document.querySelector(slot("event-calendar-drag"))).toBeNull();
  });

  test("renders on the server without warnings", () => {
    const error = vi.spyOn(console, "error");
    onTestFinished(() => error.mockRestore());
    const html = renderToString(<Demo />);
    expect(html).toContain('data-slot="event-calendar-grid"');
    expect(html).toContain("December 2026");
    expect(html).not.toContain("event-calendar-drag");
    expect(error).not.toHaveBeenCalled();
  });

  test("nothing moves as it mounts, and nothing runs at rest", async () => {
    await render(<Demo />);
    expect(document.getAnimations()).toHaveLength(0);
    await settle();
    expect(await measureIdle(1000)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("events that arrive fall in as drops, staggered by day", async () => {
    await render(<Demo />);
    await userEvent.click(button("Next month"));
    await userEvent.click(button("Previous month"));
    const falls = chip("g")
      .getAnimations()
      .filter((a) => !(a as CSSTransition).transitionProperty);
    expect(falls.length).toBeGreaterThan(0);
    const delay = (id: string) => chip(id).getAnimations()[0]?.effect?.getTiming().delay as number;
    expect(delay("g")).toBeGreaterThan(delay("c"));
    for (const a of document.getAnimations()) a.finish();
    await settle();
  });

  test("an event that goes drips away, then leaves; its day closes up", async () => {
    const view = await render(<Demo />);
    await view.rerender(<Demo events={EVENTS.filter((e) => e.id !== "c")} />);
    const ghost = q('[data-event-id="c"][data-leaving]');
    expect(ghost.getAttribute("aria-hidden")).toBe("true");
    expect(ghost.tabIndex).toBe(-1);
    // Its place is kept: still first, and the day still shows three of what is left.
    expect(names("2026-12-09")).toEqual(["Planning", "Review", "Checkout", "Retries"]);
    expect(ghost.getAnimations().length).toBeGreaterThan(0);
    for (const a of ghost.getAnimations()) a.finish();
    await expect.poll(() => document.querySelector("[data-leaving]")).toBeNull();
  });

  test("an event hidden behind +N goes without a ghost", async () => {
    const view = await render(<Demo />);
    await view.rerender(<Demo events={EVENTS.filter((e) => e.id !== "f")} />);
    expect(document.querySelector("[data-leaving]")).toBeNull();
  });

  test("+N more opens the day's list over the day; Escape and an outside press close it", async () => {
    await render(<Demo />);
    const more = q(slot("event-calendar-more"));
    await userEvent.click(more);
    const panel = () => document.querySelector<HTMLElement>(slot("event-calendar-popover"));
    await expect.poll(panel).not.toBeNull();
    expect(panel()?.getAttribute("aria-label")).toBe("Wednesday, December 9, 2026");
    expect(panel()?.getAttribute("role")).toBe("dialog");
    expect(panel()?.querySelectorAll(slot("event-calendar-event"))).toHaveLength(5);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    await expect.poll(panel).toBeNull();
    expect(document.activeElement).toBe(more);
    await userEvent.click(more);
    await expect.poll(panel).not.toBeNull();
    await userEvent.click(q(slot("event-calendar-title")));
    await expect.poll(panel).toBeNull();
    await userEvent.click(more);
    await expect.poll(panel).not.toBeNull();
    await userEvent.click(button("Close"));
    await expect.poll(panel).toBeNull();
  });

  test("the keyboard picks an event up, moves it, and puts it down with its time", async () => {
    const log = vi.fn();
    await render(<Stateful log={log} />);
    chip("g").focus();
    await userEvent.keyboard(" ");
    await expect.poll(status).toBe("Offline queue picked up. Wednesday, December 16, 2026.");
    expect(q('[data-slot="event-calendar-drag"]').textContent).toBe("Offline queue");
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(status).toBe("Thursday, December 17, 2026");
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(status).toBe("Thursday, December 24, 2026");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(chip("g"));
    await userEvent.keyboard("{Enter}");
    await expect.poll(status).toBe("Offline queue moved to Thursday, December 24, 2026.");
    expect(log).toHaveBeenCalledWith({ id: "g", from: d(16, 11, 15), to: d(24, 11, 15) });
    await expect.poll(() => document.querySelector(slot("event-calendar-drag"))).toBeNull();
    await expect.poll(() => document.activeElement).toBe(chip("g"));
    expect(chip("g").closest<HTMLElement>(slot("event-calendar-day"))?.dataset.date).toBe(
      "2026-12-24",
    );
  });

  test("Escape puts it back, and arrows stay within the days in view", async () => {
    const log = vi.fn();
    await render(<Stateful log={log} view="week" />);
    chip("g").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{ArrowUp}");
    await userEvent.keyboard("{ArrowDown}");
    expect(status()).toBe("Offline queue picked up. Wednesday, December 16, 2026.");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toBe("Tuesday, December 15, 2026");
    await userEvent.keyboard("{Escape}");
    await expect.poll(status).toBe("Offline queue put back.");
    await expect.poll(() => document.querySelector(slot("event-calendar-drag"))).toBeNull();
    expect(log).not.toHaveBeenCalled();
    await expect.poll(() => document.activeElement).toBe(chip("g"));
    expect(chip("g").hasAttribute("data-gone")).toBe(false);
  });

  test("right to left, the arrows follow the days", async () => {
    await render(
      <div dir="rtl">
        <Demo />
      </div>,
    );
    chip("g").focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowLeft}");
    await expect.poll(status).toBe("Thursday, December 17, 2026");
    await userEvent.keyboard("{Escape}");
  });

  test("a move the app refuses goes back", async () => {
    await render(<Demo />);
    chip("g").focus();
    await userEvent.keyboard(" {ArrowRight}{Enter}");
    await expect.poll(status).toBe("Offline queue put back.");
    await expect.poll(() => document.querySelector(slot("event-calendar-drag"))).toBeNull();
  });

  test("with reduced motion: no goo, the day is ringed, and nothing squashes", async () => {
    await commands.setReducedMotion("reduce");
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await render(<Stateful />);
    chip("g").focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    expect(document.querySelector(slot("event-calendar-goo"))).toBeNull();
    expect(getComputedStyle(day("2026-12-17")).boxShadow).not.toBe("none");
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.querySelector(slot("event-calendar-drag"))).toBeNull();
    expect(chip("g").getAnimations()).toHaveLength(0);
  });

  test.for(["light", "dark"] as const)("has no axe violations (%s)", async (theme) => {
    document.documentElement.dataset.theme = theme;
    onTestFinished(() => {
      delete document.documentElement.dataset.theme;
    });
    await render(
      <div style={{ background: "var(--ow-bg)", color: "var(--ow-fg)" }}>
        <Demo />
      </div>,
    );
    expect((await axeReport(document.body)).violations).toEqual([]);
    await userEvent.click(q(slot("event-calendar-more")));
    await expect.poll(() => document.querySelector(slot("event-calendar-popover"))).not.toBeNull();
    for (const a of document.getAnimations()) a.finish();
    expect((await axeReport(document.body)).violations).toEqual([]);
    await userEvent.keyboard("{Escape}");
  });

  test("has no axe violations read only, in the week view", async () => {
    await render(<Demo view="week" date={d(9)} onEventMove={undefined} />);
    expect((await axeReport(document.body)).violations).toEqual([]);
  });

  test("an event back before it has dripped away shows again, and can leave again", async () => {
    const screen = await render(<Demo />);
    const without = EVENTS.filter((event) => event.id !== "g");
    const finish = () => {
      for (const animation of document.getAnimations()) animation.finish();
    };
    await screen.rerender(<Demo events={without} />);
    await screen.rerender(<Demo />);
    finish();
    await expect.poll(() => getComputedStyle(chip("g")).opacity).toBe("1");
    expect(getComputedStyle(chip("g")).clipPath).toBe("none");
    await screen.rerender(<Demo events={without} />);
    finish();
    await expect.poll(() => document.querySelector('[data-event-id="g"]')).toBeNull();
  });

  test("Escape twice closes the list", async () => {
    await render(<Demo maxPerDay={1} />);
    const panel = () => document.querySelector(slot("event-calendar-popover"));
    await userEvent.click(q(slot("event-calendar-more")));
    await expect.poll(panel).not.toBeNull();
    await expect.poll(() => panel()?.contains(document.activeElement)).toBe(true);
    for (const animation of document.getAnimations()) animation.finish();
    await userEvent.keyboard("{Escape}");
    // Held mid-pour, so the second press finds it closing.
    await expect.poll(() => panel()?.getAnimations().length).toBeGreaterThan(0);
    for (const animation of document.getAnimations()) animation.pause();
    await userEvent.keyboard("{Escape}");
    for (const animation of document.getAnimations()) animation.finish();
    await expect.poll(panel).toBeNull();
  });

  test("after a refused move, a hidden event's +N takes the focus", async () => {
    const events = [...EVENTS, { id: "h", date: d(16, 17), title: "Hand-off" }];
    await render(<Demo events={events} maxPerDay={1} />);
    await userEvent.click(button("4 more on Wednesday, December 9, 2026"));
    const panel = () => document.querySelector(slot("event-calendar-popover"));
    await expect.poll(panel).not.toBeNull();
    const hidden = q(`${slot("event-calendar-popover")} [data-event-id="f"]`);
    hidden.focus();
    await userEvent.keyboard(" ");
    // A week down, onto a day with a "+N more" of its own.
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.querySelector(slot("event-calendar-drag"))).toBeNull();
    const more = day("2026-12-09").querySelector(slot("event-calendar-more"));
    await expect.poll(() => document.activeElement).toBe(more);
  });

  test("the server does not guess today, so another day hydrates cleanly", async () => {
    const calendar = <EventCalendar.Root events={EVENTS} getLabel={(e) => e.title} />;
    vi.useFakeTimers({ toFake: ["Date"] });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    vi.setSystemTime(new Date(2026, 9, 5));
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = renderToString(calendar);
    expect(host.querySelector("[data-today], [aria-current]")).toBeNull();
    expect(getComputedStyle(host.querySelector('[role="grid"]') as Element).visibility).toBe(
      "hidden",
    );
    vi.setSystemTime(d(16));
    const errors: unknown[] = [];
    const root = hydrateRoot(host, calendar, { onRecoverableError: (e) => errors.push(e) });
    onTestFinished(() => {
      root.unmount();
      host.remove();
    });
    await expect.poll(title).toBe("December 2026");
    expect(errors).toEqual([]);
    expect(day("2026-12-16").hasAttribute("data-today")).toBe(true);
    expect(getComputedStyle(q('[role="grid"]')).visibility).toBe("visible");
  });

  test("every element the calendar draws has a slot", async () => {
    await render(<Demo maxPerDay={1} />);
    await userEvent.click(q(slot("event-calendar-more")));
    await expect.poll(() => document.querySelector(slot("event-calendar-popover"))).not.toBeNull();
    for (const name of ["popover-weekday", "popover-day", "digit"]) {
      expect(q(slot(`event-calendar-${name}`)).className).toContain(`ow-event-calendar__${name}`);
    }
    await userEvent.keyboard("{Escape}");
    chip("g").focus();
    await userEvent.keyboard(" ");
    await expect.poll(() => document.querySelector(".ow-event-calendar__blob")).not.toBeNull();
    for (const blob of all(".ow-event-calendar__blob")) {
      expect(blob.dataset.slot).toBe("event-calendar-blob");
    }
    const copy = q(slot("event-calendar-drag")).firstElementChild as HTMLElement;
    expect(copy.dataset.slot).toBe("event-calendar-event");
    await userEvent.keyboard("{Escape}");
  });

  test("hover styles need a fine pointer that can hover", async () => {
    await render(<Demo />);
    const loose: string[] = [];
    let hovers = 0;
    const walk = (rules: CSSRuleList, guarded: boolean) => {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule && /ow-event-calendar.*:hover/.test(rule.selectorText)) {
          hovers += 1;
          if (!guarded) loose.push(rule.selectorText);
        }
        const fine = rule instanceof CSSMediaRule && rule.conditionText.includes("pointer: fine");
        if (rule instanceof CSSImportRule) continue;
        if ("cssRules" in rule) walk(rule.cssRules as CSSRuleList, guarded || fine);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
    expect(hovers).toBeGreaterThan(0);
    expect(loose).toEqual([]);
  });
});
