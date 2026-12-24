import { type CSSProperties, useState } from "react";
import { afterEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { EventCalendar, type EventCalendarEvent, type EventCalendarRootProps } from "./index";

interface Item extends EventCalendarEvent {
  title: string;
}

const d = (day: number, hour = 0, minute = 0) => new Date(2026, 11, day, hour, minute);

const EVENTS: Item[] = [
  { id: "a", date: d(9), allDay: true, title: "Checkout revamp for the whole team" },
  { id: "b", date: d(9, 14, 0), title: "Review" },
  { id: "c", date: d(9, 9, 30), title: "Planning" },
  { id: "g", date: d(16, 11, 15), title: "Offline queue" },
];

const log = vi.fn();

function Demo({
  dir,
  width = 800,
  fontSize,
  ...props
}: Partial<EventCalendarRootProps<Item>> & { dir?: "rtl"; width?: number; fontSize?: string }) {
  const [events, setEvents] = useState(EVENTS);
  return (
    <div dir={dir} style={{ inlineSize: width, fontSize }}>
      <EventCalendar.Root
        events={events}
        getLabel={(e) => e.title}
        today={d(16)}
        aria-label="Team calendar"
        onEventMove={(move) => {
          log(move);
          setEvents((now) => now.map((e) => (e.id === move.id ? { ...e, date: move.to } : e)));
        }}
        {...props}
      />
    </div>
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
const chip = (id: string) => q(`${slot("event-calendar-day")} [data-event-id="${id}"]`);
const dayOf = (id: string) =>
  chip(id).closest<HTMLElement>(slot("event-calendar-day"))?.dataset.date;
const face = () => document.querySelector<HTMLElement>(slot("event-calendar-drag"));
const rect = (el: Element) => el.getBoundingClientRect();
const middle = (el: Element) => {
  const box = rect(el);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

// Frames and timers on a clock the test steps; React commits on its own messages between steps.
const task = () =>
  new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(null);
  });

function useClock() {
  vi.useFakeTimers({
    toFake: [
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "setTimeout",
      "clearTimeout",
      "performance",
    ],
  });
  onTestFinished(() => {
    vi.useRealTimers();
  });
}

async function run(ms: number) {
  for (let at = 0; at < ms; at += 16) {
    await vi.advanceTimersByTimeAsync(16);
    await task();
  }
}

function pointer(
  type: string,
  target: EventTarget,
  { x, y }: { x: number; y: number },
  pointerType = "mouse",
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX: x,
      clientY: y,
      pointerId: 7,
      pointerType,
      button: 0,
      bubbles: true,
    }),
  );
}

afterEach(() => {
  log.mockClear();
});

describe("Event Calendar geometry", () => {
  test("seven equal columns; every week as tall, whatever is on it", async () => {
    await render(<Demo />);
    const widths = all(slot("event-calendar-weekday")).map((el) => rect(el).width);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
    for (const row of all(slot("event-calendar-week"))) expect(rect(row).height).toBe(137);
    expect(rect(chip("g")).height).toBe(24);
    expect(Math.abs(rect(chip("b")).top - rect(chip("c")).bottom - 3)).toBeLessThanOrEqual(0.5);
  });

  test("maxPerDay sets the weeks' height", async () => {
    await render(<Demo maxPerDay={1} />);
    expect(rect(q(slot("event-calendar-week"))).height).toBe(83);
    const more = q(slot("event-calendar-more"));
    expect(more.textContent).toBe("+2 more");
    expect(rect(more).height).toBe(24);
    expect(rect(more).bottom).toBeLessThanOrEqual(rect(day("2026-12-09")).bottom);
  });

  test("a day too narrow for the words writes the count alone, on one line", async () => {
    await render(<Demo width={340} maxPerDay={1} />);
    const more = q(slot("event-calendar-more"));
    expect(getComputedStyle(more).fontSize).toBe("0px");
    expect(getComputedStyle(more, "::after").content).toContain("+2");
    expect(rect(more).height).toBe(24);
    expect(rect(more).right).toBeLessThanOrEqual(rect(day("2026-12-09")).right);
    expect(more.getAttribute("aria-label")).toContain("2 more on");
  });

  test("the week view opens one week to 440px and closes the rest, lines and all", async () => {
    await render(<Demo view="week" />);
    const rows = all(slot("event-calendar-week"));
    expect(rows.map((row) => rect(row).height)).toEqual([0, 0, 440, 0, 0]);
    // The weekdays, one hairline, the week, and the two borders.
    const header = rect(q(slot("event-calendar-weekdays"))).height;
    expect(rect(q(slot("event-calendar-grid"))).height).toBeCloseTo(header + 1 + 440 + 2, 0);
  });

  for (const fontSize of ["100%", "116%"]) {
    test(`long titles and the header fit a narrow calendar (text at ${fontSize})`, async () => {
      await render(<Demo width={340} fontSize={fontSize} />);
      const root = q(slot("event-calendar"));
      expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
      const cell = rect(day("2026-12-09"));
      expect(rect(chip("a")).right).toBeLessThanOrEqual(cell.right);
      const label = chip("a").querySelector("span") as HTMLElement;
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      expect(rect(chip("a")).height).toBe(24);
    });
  }

  test("right to left, the days mirror and the marker follows the switch", async () => {
    await render(<Demo dir="rtl" />);
    const [first, second] = all(slot("event-calendar-weekday"));
    expect(rect(first as Element).left).toBeGreaterThan(rect(second as Element).left);
    const marker = q(slot("event-calendar-marker"));
    const [month] = all(slot("event-calendar-view"));
    // Within half a pixel: wider fonts put the edges between pixels, which each engine rounds.
    const off = () => {
      for (const animation of marker.getAnimations()) animation.finish();
      const at = rect(marker);
      const item = rect(month as Element);
      return Math.max(Math.abs(at.left - item.left), Math.abs(at.width - item.width));
    };
    await expect.poll(off).toBeLessThanOrEqual(0.5);
  });

  /** How far the marker is from the chosen view, once it has got there. */
  const markerOff = () => {
    const marker = q(slot("event-calendar-marker"));
    for (const animation of marker.getAnimations()) animation.finish();
    const at = rect(marker);
    const item = rect(q(`${slot("event-calendar-view")}[data-pressed]`));
    return Math.max(Math.abs(at.left - item.left), Math.abs(at.width - item.width));
  };
  /** Gives the switch a width between pixels, and waits until it has been measured. */
  async function fractionalViews() {
    const views = q(slot("event-calendar-views"));
    views.style.inlineSize = "180.4px";
    // Observers hear of a size in the order they began to watch: the marker's is the older.
    await new Promise<void>((resolve) => {
      const sizes = new ResizeObserver(() => {
        sizes.disconnect();
        resolve();
      });
      sizes.observe(views);
    });
  }

  test("a switch between pixels keeps the marker exactly on its view", async () => {
    // The week is the far one, where a wrong scale shows most.
    await render(<Demo width={801.4} defaultView="week" />);
    await fractionalViews();
    expect(markerOff()).toBeLessThan(0.05);
  });

  test("inside a scaled ancestor the marker is still on its view", async () => {
    await render(
      <div style={{ scale: "1.5", transformOrigin: "0 0" }}>
        <Demo width={500} defaultView="week" />
      </div>,
    );
    await fractionalViews();
    expect(markerOff()).toBeLessThanOrEqual(0.5);
  });

  test("the list opens over its day, at least 236px wide", async () => {
    await render(<Demo maxPerDay={1} />);
    await userEvent.click(q(slot("event-calendar-more")));
    await expect.poll(() => document.querySelector(slot("event-calendar-popover"))).not.toBeNull();
    const panel = q(slot("event-calendar-popover"));
    const cell = day("2026-12-09");
    await expect.poll(() => Math.round(rect(panel).top - rect(cell).top)).toBe(-6);
    expect(Math.round(rect(panel).left - rect(cell).left)).toBe(-8);
    expect(rect(panel).width).toBe(236);
    await userEvent.keyboard("{Escape}");
  });

  test("a mouse drags after 4px; until it tears it follows at half the pull", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const start = rect(chip("g"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, { x: from.x + 3, y: from.y });
    await run(100);
    expect(face()).toBeNull();
    pointer("pointermove", window, { x: from.x + 40, y: from.y });
    await run(600);
    expect(face()).not.toBeNull();
    expect(Math.abs(rect(face() as Element).left - start.left - 20)).toBeLessThan(2);
    expect(chip("g").hasAttribute("data-gone")).toBe(false);
    // Let go before it tears: it springs back.
    pointer("pointerup", window, { x: from.x + 40, y: from.y });
    await run(800);
    expect(face()).toBeNull();
    expect(log).not.toHaveBeenCalled();
    expect(chip("g").hasAttribute("data-lifted")).toBe(false);
  });

  test("past 44px it tears, its place closes, and a day takes it with its time", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, { x: from.x + 10, y: from.y });
    await run(32);
    pointer("pointermove", window, to);
    await run(200);
    expect(chip("g").hasAttribute("data-gone")).toBe(true);
    expect(day("2026-12-24").hasAttribute("data-over")).toBe(true);
    // The goo is only as big as what it covers, and has a pool under the day.
    const goo = q(slot("event-calendar-goo"));
    expect(goo.querySelector("[data-pool]")).not.toBeNull();
    expect(rect(goo).width).toBeLessThan(rect(q(slot("event-calendar"))).width);
    pointer("pointerup", window, to);
    await run(1000);
    expect(log).toHaveBeenCalledWith({ id: "g", from: d(16, 11, 15), to: d(24, 11, 15) });
    expect(dayOf("g")).toBe("2026-12-24");
    expect(face()).toBeNull();
    expect(document.querySelector(slot("event-calendar-goo"))).toBeNull();
    expect(chip("g").hasAttribute("data-landing")).toBe(false);
    expect(day("2026-12-24").hasAttribute("data-over")).toBe(false);
  });

  test("inside a scaled ancestor the carried event stays under the pointer", async () => {
    await render(
      <div style={{ scale: "0.8", transformOrigin: "0 0" }}>
        <Demo />
      </div>,
    );
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, { x: from.x + 10, y: from.y });
    await run(32);
    pointer("pointermove", window, to);
    await run(2000);
    // The pool below pulls it a little; it is held by its middle.
    const at = middle(face() as Element);
    expect(Math.abs(at.x - to.x)).toBeLessThan(30);
    expect(Math.abs(at.y - to.y)).toBeLessThan(30);
    expect(rect(face() as Element).width).toBeCloseTo(rect(chip("a")).width, 0);
    pointer("pointerup", window, to);
    await run(1000);
    expect(dayOf("g")).toBe("2026-12-24");
  });

  test("the loop stops while a carried event is held still", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(3000);
    expect(vi.getTimerCount()).toBe(0);
    pointer("pointermove", window, { x: to.x + 5, y: to.y });
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    await run(100);
    pointer("pointercancel", window, to);
    await run(1000);
    expect(log).not.toHaveBeenCalled();
    expect(face()).toBeNull();
  });

  test("let go over its own day, or off the calendar, it goes back", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    for (const to of [
      { x: from.x, y: from.y + 70 },
      { x: 1200, y: 780 },
    ]) {
      pointer("pointerdown", chip("g"), from);
      pointer("pointermove", window, to);
      await run(200);
      pointer("pointerup", window, to);
      await run(1000);
      expect(face()).toBeNull();
      expect(dayOf("g")).toBe("2026-12-16");
    }
    expect(log).not.toHaveBeenCalled();
  });

  test("Escape puts a pointer drag back", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(100);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await run(1000);
    pointer("pointerup", window, to);
    // The release's click is swallowed until the next task.
    await run(16);
    expect(face()).toBeNull();
    expect(log).not.toHaveBeenCalled();
    expect(dayOf("g")).toBe("2026-12-16");
  });

  test("a touch drags after a hold; moving first is a scroll", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    pointer("pointerdown", chip("g"), from, "touch");
    pointer("pointermove", window, { x: from.x, y: from.y + 20 }, "touch");
    await run(400);
    expect(face()).toBeNull();
    pointer("pointerup", window, from, "touch");

    pointer("pointerdown", chip("g"), from, "touch");
    await run(200);
    expect(face()).toBeNull();
    await run(100);
    expect(face()).not.toBeNull();
    // Carried, a finger does not scroll the page.
    const move = new Event("touchmove", { bubbles: true, cancelable: true });
    chip("g").dispatchEvent(move);
    expect(move.defaultPrevented).toBe(true);
    const to = middle(day("2026-12-24"));
    pointer("pointermove", window, to, "touch");
    await run(200);
    pointer("pointerup", window, to, "touch");
    await run(1000);
    expect(dayOf("g")).toBe("2026-12-24");
  });

  test("dropped on a full day it lands behind +N more", async () => {
    await render(<Demo maxPerDay={3} />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-09"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(100);
    pointer("pointerup", window, to);
    await run(1500);
    expect(face()).toBeNull();
    expect(q(slot("event-calendar-more")).textContent).toBe("+1 more");
    expect(log).toHaveBeenCalledOnce();
  });

  test("an event in the list can be dragged out of it", async () => {
    await render(<Demo maxPerDay={1} />);
    await userEvent.click(q(slot("event-calendar-more")));
    await expect.poll(() => document.querySelector(slot("event-calendar-popover"))).not.toBeNull();
    const inList = () => q(`${slot("event-calendar-popover")} [data-event-id="a"]`);
    await expect.poll(() => rect(inList()).height).toBe(24);
    for (const animation of document.getAnimations()) animation.finish();
    useClock();
    const from = middle(inList());
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", inList(), from);
    pointer("pointermove", window, to);
    await run(200);
    expect(face()).not.toBeNull();
    pointer("pointerup", window, to);
    await run(200);
    for (const animation of document.getAnimations()) animation.finish();
    await run(1000);
    expect(log).toHaveBeenCalledWith({ id: "a", from: d(9), to: d(24) });
    expect(dayOf("a")).toBe("2026-12-24");
    expect(document.querySelector(slot("event-calendar-popover"))).toBeNull();
  });

  test("let go while it springs back after Escape, the next drag still works", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(100);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await run(32);
    pointer("pointerup", window, to);
    // The release of a drag is not a click, wherever the event has got to.
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    window.dispatchEvent(click);
    await run(1500);
    expect(face()).toBeNull();
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(200);
    pointer("pointerup", window, to);
    await run(1500);
    expect(face()).toBeNull();
    expect(dayOf("g")).toBe("2026-12-24");
    expect(click.defaultPrevented).toBe(true);
  });

  test("the month moving on under a carried event sends it home", async () => {
    await render(<Demo />);
    useClock();
    chip("g").focus();
    const key = (name: string) =>
      (document.activeElement as Element).dispatchEvent(
        new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }),
      );
    key(" ");
    await run(100);
    key("ArrowRight");
    await run(100);
    const next = q<HTMLButtonElement>(slot("event-calendar-next"));
    next.focus();
    next.click();
    await run(1500);
    expect(face()).toBeNull();
    expect(q(slot("event-calendar-title")).textContent).toBe("January 2027");
    // Where the user went, not back to an event that is not there.
    expect(document.activeElement).toBe(next);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await run(500);
    expect(log).not.toHaveBeenCalled();
  });

  test("a new width under a carried event moves the days it can drop on", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, { x: from.x + 10, y: from.y });
    await run(100);
    const root = q(slot("event-calendar"));
    (root.parentElement as HTMLElement).style.inlineSize = "600px";
    // Observers hear of a size in the order they began to watch: the drag's is the older.
    await new Promise<void>((resolve) => {
      const sizes = new ResizeObserver(() => {
        sizes.disconnect();
        resolve();
      });
      sizes.observe(root);
    });
    const to = middle(day("2026-12-24"));
    pointer("pointermove", window, to);
    await run(200);
    pointer("pointerup", window, to);
    await run(1500);
    expect(log).toHaveBeenCalledWith({ id: "g", from: d(16, 11, 15), to: d(24, 11, 15) });
  });

  test("a pointer drag passing over days draws nothing again, and says nothing", async () => {
    const drawn = vi.fn((event: Item) => event.title);
    await render(<Demo renderEvent={drawn} />);
    useClock();
    const from = middle(chip("g"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, middle(day("2026-12-22")));
    await run(200);
    drawn.mockClear();
    for (const date of ["2026-12-23", "2026-12-24", "2026-12-25"]) {
      pointer("pointermove", window, middle(day(date)));
      await run(100);
    }
    expect(drawn).not.toHaveBeenCalled();
    expect(q(slot("event-calendar-status")).textContent).toBe("");
    pointer("pointercancel", window, from);
    await run(1000);
  });

  test("with less motion there is no taffy: it follows, and tears past 44px", async () => {
    await render(<Demo style={{ "--ow-motion-scale": 0 } as CSSProperties} />);
    useClock();
    const from = middle(chip("g"));
    const start = rect(chip("g"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, { x: from.x + 30, y: from.y });
    await run(100);
    expect(rect(face() as Element).left - start.left).toBeCloseTo(30, 0);
    expect(chip("g").hasAttribute("data-gone")).toBe(false);
    pointer("pointermove", window, { x: from.x + 60, y: from.y });
    await run(100);
    expect(chip("g").hasAttribute("data-gone")).toBe(true);
    pointer("pointercancel", window, from);
    await run(1000);
  });

  test("a frame of a drag reads no styles", async () => {
    await render(<Demo />);
    useClock();
    const from = middle(chip("g"));
    const to = middle(day("2026-12-24"));
    pointer("pointerdown", chip("g"), from);
    pointer("pointermove", window, to);
    await run(2000);
    const read = vi.spyOn(window, "getComputedStyle");
    onTestFinished(() => read.mockRestore());
    pointer("pointermove", window, { x: to.x + 5, y: to.y });
    await run(200);
    expect(read).not.toHaveBeenCalled();
    pointer("pointercancel", window, to);
    await run(1000);
  });

  test("right to left, the chevrons mirror", async () => {
    await render(<Demo dir="rtl" />);
    for (const name of ["event-calendar-previous", "event-calendar-next"]) {
      expect(getComputedStyle(q(`${slot(name)} svg`)).scale).toBe("-1 1");
    }
  });

  test("a view switch that wraps stays at the end of its line", async () => {
    await render(<Demo width={340} />);
    const views = rect(q(slot("event-calendar-views")));
    expect(views.top).toBeGreaterThanOrEqual(rect(q(slot("event-calendar-title"))).bottom);
    expect(
      Math.abs(views.right - rect(q(slot("event-calendar-header"))).right),
    ).toBeLessThanOrEqual(0.5);
  });
});
