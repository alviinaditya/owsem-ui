import { createRef, type ReactElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { day, toISODate } from "./dates";
import { Calendar, type DateRange } from "./index";

const DEC = day(2026, 11, 1);
const root = document.documentElement;

const grid = (container: Element) => container.querySelectorAll<HTMLElement>("[role=grid]");
const button = (container: Element, name: string) => {
  const found = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.getAttribute("aria-label") === name,
  );
  if (!found) throw new Error(`no button ${name}`);
  return found;
};
const full = (d: Date, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(d);
const dec = (container: Element, n: number) => button(container, full(day(2026, 11, n)));
const focusedDay = () => document.activeElement?.getAttribute("aria-label");
const titles = (container: Element) =>
  [...container.querySelectorAll("[data-slot=calendar-title]")].map((t) => t.textContent);

async function mount(ui: ReactElement) {
  const screen = await render(ui);
  return { screen, box: screen.container };
}

describe("Calendar", () => {
  test("draws the header, the month, the weekdays, and six weeks", async () => {
    const { box } = await mount(<Calendar.Root defaultMonth={DEC} />);
    expect(titles(box)).toEqual(["December 2026"]);
    expect(box.querySelectorAll("[role=columnheader]")).toHaveLength(7);
    expect(box.querySelector("[role=columnheader]")?.textContent).toBe("SunSunday");
    expect(box.querySelectorAll("[role=gridcell]")).toHaveLength(42);
    expect(grid(box)[0]?.getAttribute("aria-labelledby")).toBe(
      box.querySelector("[data-slot=calendar-title]")?.id,
    );
  });

  test("the locale names the days and sets the week's first; weekStartsOn overrides it", async () => {
    const { box, screen } = await mount(<Calendar.Root defaultMonth={DEC} locale="id-ID" />);
    expect(titles(box)).toEqual(["Desember 2026"]);
    expect(box.querySelector("[role=columnheader]")?.textContent).toBe("MinMinggu");
    await screen.rerender(<Calendar.Root defaultMonth={DEC} locale="en-GB" />);
    expect(box.querySelector("[role=columnheader]")?.textContent).toBe("MonMonday");
    await screen.rerender(<Calendar.Root defaultMonth={DEC} locale="en-GB" weekStartsOn={6} />);
    expect(box.querySelector("[role=columnheader]")?.textContent).toBe("SatSaturday");
  });

  test("a press chooses a day, and reports Base UI's change details", async () => {
    const change = vi.fn();
    const { box } = await mount(<Calendar.Root defaultMonth={DEC} onValueChange={change} />);
    await userEvent.click(dec(box, 9));
    expect(change).toHaveBeenCalledTimes(1);
    expect(toISODate(change.mock.calls[0]?.[0])).toBe("2026-12-09");
    expect(change.mock.calls[0]?.[1].reason).toBe("day-press");
    expect(dec(box, 9).hasAttribute("data-selected")).toBe(true);
    expect(dec(box, 9).closest("[role=gridcell]")?.getAttribute("aria-selected")).toBe("true");
  });

  test("a canceled change and readOnly keep the value", async () => {
    const { box, screen } = await mount(
      <Calendar.Root defaultMonth={DEC} onValueChange={(_, details) => details.cancel()} />,
    );
    await userEvent.click(dec(box, 9));
    expect(dec(box, 9).hasAttribute("data-selected")).toBe(false);
    const change = vi.fn();
    await screen.rerender(<Calendar.Root defaultMonth={DEC} readOnly onValueChange={change} />);
    await userEvent.click(dec(box, 9));
    expect(change).not.toHaveBeenCalled();
  });

  test("min, max, and isDateDisabled: dimmed, focusable, and not chosen", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <Calendar.Root
        defaultMonth={DEC}
        min={day(2026, 11, 3)}
        max={day(2026, 11, 28)}
        isDateDisabled={(d) => d.getDay() === 0}
        onValueChange={change}
      />,
    );
    for (const n of [2, 6, 29]) {
      expect(dec(box, n).getAttribute("aria-disabled")).toBe("true");
      expect(dec(box, n).disabled).toBe(false);
      await userEvent.click(dec(box, n), { force: true });
    }
    expect(change).not.toHaveBeenCalled();
    // Nowhere earlier or later to go: the buttons are dimmed and keep focus.
    expect(button(box, "Previous month").getAttribute("aria-disabled")).toBe("true");
    expect(button(box, "Next month").getAttribute("aria-disabled")).toBe("true");
  });

  test("previous and next change the month and leave focus on the button", async () => {
    const month = vi.fn();
    const { box } = await mount(<Calendar.Root defaultMonth={DEC} onMonthChange={month} />);
    await userEvent.click(button(box, "Next month"));
    expect(titles(box)).toEqual(["January 2027"]);
    expect(toISODate(month.mock.calls[0]?.[0])).toBe("2027-01-01");
    expect(focusedDay()).toBe("Next month");
    expect(box.querySelector("[data-slot=calendar-weeks]")?.getAttribute("data-direction")).toBe(
      "next",
    );
    await userEvent.click(button(box, "Previous month"));
    expect(box.querySelector("[data-slot=calendar-weeks]")?.getAttribute("data-direction")).toBe(
      "previous",
    );
  });

  test("month is controlled by month and onMonthChange", async () => {
    function Controlled() {
      const [month, setMonth] = useState(DEC);
      return (
        <>
          <Calendar.Root month={month} onMonthChange={setMonth} />
          <output>{toISODate(month)}</output>
        </>
      );
    }
    const { box } = await mount(<Controlled />);
    await userEvent.click(button(box, "Previous month"));
    expect(box.querySelector("output")?.textContent).toBe("2026-11-01");
    expect(titles(box)).toEqual(["November 2026"]);
  });

  test("one day takes Tab, and the grid's keys move it", async () => {
    const { box } = await mount(<Calendar.Root defaultValue={day(2026, 11, 9)} />);
    expect(box.querySelectorAll("[data-slot=calendar-day][tabindex='0']")).toHaveLength(1);
    dec(box, 9).focus();
    const to = async (key: string, date: Date) => {
      await userEvent.keyboard(key);
      expect(focusedDay()).toBe(full(date));
    };
    await to("{ArrowRight}", day(2026, 11, 10));
    await to("{ArrowDown}", day(2026, 11, 17));
    await to("{ArrowLeft}", day(2026, 11, 16));
    await to("{ArrowUp}", day(2026, 11, 9));
    await to("{Home}", day(2026, 11, 6));
    await to("{End}", day(2026, 11, 12));
    await to("{PageDown}", day(2027, 0, 12));
    expect(titles(box)).toEqual(["January 2027"]);
    await to("{PageUp}", day(2026, 11, 12));
    await to("{Shift>}{PageDown}{/Shift}", day(2027, 11, 12));
    await to("{Shift>}{PageUp}{/Shift}", day(2026, 11, 12));
    expect(box.querySelectorAll("[data-slot=calendar-day][tabindex='0']")).toHaveLength(1);
  });

  test("arrows cross into the next month, and Enter and Space choose", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <Calendar.Root defaultValue={day(2026, 11, 31)} onValueChange={change} />,
    );
    button(box, full(day(2026, 11, 31))).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedDay()).toBe(full(day(2027, 0, 1)));
    expect(titles(box)).toEqual(["January 2027"]);
    await userEvent.keyboard("{Enter}");
    expect(toISODate(change.mock.calls[0]?.[0])).toBe("2027-01-01");
    await userEvent.keyboard("{ArrowRight} ");
    expect(toISODate(change.mock.calls[1]?.[0])).toBe("2027-01-02");
  });

  test("arrows stop at min and max, and reach disabled days without choosing them", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <Calendar.Root
        defaultValue={day(2026, 11, 3)}
        min={day(2026, 11, 2)}
        max={day(2026, 11, 4)}
        isDateDisabled={(d) => d.getDate() === 4}
        onValueChange={change}
      />,
    );
    dec(box, 3).focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(focusedDay()).toBe(full(day(2026, 11, 2)));
    await userEvent.keyboard("{PageDown}");
    expect(focusedDay()).toBe(full(day(2026, 11, 4)));
    await userEvent.keyboard("{Enter}");
    expect(change).not.toHaveBeenCalled();
  });

  test("right to left, the arrows follow the reading direction", async () => {
    root.dir = "rtl";
    onTestFinished(() => root.removeAttribute("dir"));
    const { box } = await mount(<Calendar.Root defaultValue={day(2026, 11, 9)} />);
    dec(box, 9).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(focusedDay()).toBe(full(day(2026, 11, 10)));
  });

  test("a range: the first press starts it, the second ends it, swapped when earlier", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <Calendar.Root mode="range" defaultMonth={DEC} onValueChange={change} />,
    );
    await userEvent.click(dec(box, 15));
    expect(change.mock.calls[0]?.[0].end).toBeNull();
    expect(box.querySelector("[role=status]")?.textContent).toBe(
      "Dec 15, 2026 selected. Choose the end date.",
    );
    await userEvent.click(dec(box, 10));
    const { start, end } = (change.mock.calls[1] as [DateRange])[0];
    expect([toISODate(start as Date), toISODate(end as Date)]).toEqual([
      "2026-12-10",
      "2026-12-15",
    ]);
    expect(dec(box, 10).hasAttribute("data-range-start")).toBe(true);
    expect(dec(box, 12).hasAttribute("data-range-middle")).toBe(true);
    expect(dec(box, 15).hasAttribute("data-range-end")).toBe(true);
    expect(box.querySelector("[role=status]")?.textContent).toBe(
      "Selected Dec 10, 2026 – Dec 15, 2026",
    );
    expect(grid(box)[0]?.getAttribute("aria-multiselectable")).toBe("true");
    // A third press starts again.
    await userEvent.click(dec(box, 20));
    expect(change.mock.calls[2]?.[0].end).toBeNull();
  });

  test("while choosing the end, the hovered or focused day previews the range", async () => {
    const { box } = await mount(<Calendar.Root mode="range" defaultMonth={DEC} />);
    await userEvent.click(dec(box, 10));
    await userEvent.hover(dec(box, 13));
    await expect.poll(() => dec(box, 12).hasAttribute("data-preview")).toBe(true);
    expect(dec(box, 13).hasAttribute("data-range-end")).toBe(true);
    expect(dec(box, 13).hasAttribute("data-selected")).toBe(false);
    dec(box, 10).focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect.poll(() => dec(box, 9).hasAttribute("data-preview")).toBe(true);
    expect(dec(box, 8).hasAttribute("data-range-start")).toBe(true);
    expect(dec(box, 12).hasAttribute("data-preview")).toBe(false);
  });

  test("maxDays disables the days too far from the start", async () => {
    const { box } = await mount(<Calendar.Root mode="range" defaultMonth={DEC} maxDays={3} />);
    await userEvent.click(dec(box, 10));
    expect(dec(box, 12).hasAttribute("data-disabled")).toBe(false);
    expect(dec(box, 13).hasAttribute("data-disabled")).toBe(true);
    expect(dec(box, 7).hasAttribute("data-disabled")).toBe(true);
    await userEvent.click(dec(box, 12));
    expect(dec(box, 25).hasAttribute("data-disabled")).toBe(false);
  });

  test("two months, with the earlier days beside a range's end, and no outside days", async () => {
    const { box } = await mount(
      <Calendar.Root
        mode="range"
        numberOfMonths={2}
        defaultValue={{ start: day(2026, 11, 1), end: day(2026, 11, 22) }}
      />,
    );
    expect(titles(box)).toEqual(["November 2026", "December 2026"]);
    expect(box.querySelectorAll("[data-slot=calendar-day]")).toHaveLength(30 + 31);
    button(box, full(day(2026, 10, 30))).focus();
    // Into the second month without paging.
    await userEvent.keyboard("{ArrowRight}");
    expect(focusedDay()).toBe(full(day(2026, 11, 1)));
    expect(titles(box)).toEqual(["November 2026", "December 2026"]);
  });

  test("outside days show with one month, and choosing one shows its month", async () => {
    const { box, screen } = await mount(<Calendar.Root defaultMonth={DEC} />);
    const outside = button(box, full(day(2026, 10, 30)));
    expect(outside.hasAttribute("data-outside")).toBe(true);
    await userEvent.click(outside);
    expect(titles(box)).toEqual(["November 2026"]);
    expect(focusedDay()).toBe(full(day(2026, 10, 30)));
    await screen.rerender(<Calendar.Root key="off" defaultMonth={DEC} showOutsideDays={false} />);
    expect(box.querySelectorAll("[data-slot=calendar-day]")).toHaveLength(31);
  });

  test("renderDay and labels.day replace a day's content and name", async () => {
    const { box } = await mount(
      <Calendar.Root
        defaultMonth={DEC}
        renderDay={(state) => <b>{state.text}*</b>}
        labels={{ day: (_, formatted) => `${formatted}!`, nextMonth: "Berikutnya" }}
      />,
    );
    expect(button(box, `${full(day(2026, 11, 9))}!`).textContent).toBe("9*");
    button(box, "Berikutnya");
  });

  test("the Grid's function draws Day parts, which take className and ref", async () => {
    const ref = createRef<HTMLButtonElement>();
    const { box } = await mount(
      <Calendar.Root defaultMonth={DEC}>
        <Calendar.Month>
          <Calendar.Title />
          <Calendar.Grid>
            {(state) => (
              <Calendar.Day
                day={state}
                className="mine"
                ref={state.date.getDate() === 9 && !state.outside ? ref : undefined}
              />
            )}
          </Calendar.Grid>
        </Calendar.Month>
      </Calendar.Root>,
    );
    expect(box.querySelectorAll(".ow-calendar__day.mine")).toHaveLength(42);
    expect(ref.current?.textContent).toBe("9");
    expect(box.querySelector("[data-slot=calendar-previous]")).toBeNull();
  });

  test("every part has its data-slot, and the root takes ref, className, and render", async () => {
    const ref = createRef<HTMLDivElement>();
    const { box } = await mount(
      <Calendar.Root ref={ref} className="mine" render={<section />} defaultMonth={DEC} />,
    );
    expect(ref.current?.tagName).toBe("SECTION");
    expect(ref.current?.classList.contains("mine")).toBe(true);
    for (const slot of [
      "calendar",
      "calendar-previous",
      "calendar-next",
      "calendar-month",
      "calendar-title",
      "calendar-grid",
      "calendar-weekdays",
      "calendar-weekday",
      "calendar-weeks",
      "calendar-week",
      "calendar-cell",
      "calendar-day",
    ]) {
      expect(box.querySelector(`[data-slot=${slot}]`) ?? ref.current, slot).toBeTruthy();
      if (slot !== "calendar") expect(box.querySelector(`[data-slot=${slot}]`), slot).toBeTruthy();
    }
  });

  test("disabled: nothing moves or chooses, and it is dimmed once", async () => {
    const { box } = await mount(<Calendar.Root defaultMonth={DEC} disabled />);
    expect(dec(box, 9).disabled).toBe(true);
    expect(getComputedStyle(dec(box, 9)).opacity).toBe("1");
    expect(getComputedStyle(box.querySelector(".ow-calendar") as Element).opacity).toBe("0.5");
  });

  test("has no axe violations, light and dark", async () => {
    const { box } = await mount(
      <Calendar.Root
        mode="range"
        defaultValue={{ start: day(2026, 11, 3), end: day(2026, 11, 9) }}
        isDateDisabled={(d) => d.getDay() === 6}
      />,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect((await axeReport(box)).violations).toEqual([]);
    }
    root.removeAttribute("data-theme");
  });

  test("nothing runs at rest, also after a month change", async () => {
    const { box } = await mount(<Calendar.Root defaultMonth={DEC} />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
    await userEvent.click(button(box, "Next month"));
    await userEvent.hover(document.documentElement, { position: { x: 1270, y: 790 } });
    await Promise.all(document.getAnimations().map((a) => a.finished));
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("renders on the server", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToString(<Calendar.Root defaultMonth={DEC} />);
    expect(html).toContain("December 2026");
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
