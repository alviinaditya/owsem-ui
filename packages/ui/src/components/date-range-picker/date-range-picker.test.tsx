import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { day, toISODate } from "../calendar/dates";
import { Field } from "../field/index";
import { Form } from "../form/index";
import { DateRangePicker, dateRangePresets } from "./index";

const root = document.documentElement;
const RANGE = { start: day(2026, 11, 1), end: day(2026, 11, 22) };
const full = (d: Date) => new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(d);
const medium = (a: Date, b: Date, locale = "en-US") =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).formatRange(a, b);
const presets = dateRangePresets({}, () => day(2026, 11, 22));

const trigger = (box: Element) =>
  box.querySelector("[data-slot=date-range-picker-trigger]") as HTMLButtonElement;
const popup = () => document.querySelector<HTMLElement>("[data-slot=date-range-picker-popup]");
const dayButton = (d: Date) =>
  document.querySelector(`[data-slot=calendar-day][aria-label="${full(d)}"]`) as HTMLElement;
const preset = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>("[data-slot=date-range-picker-preset]")].find(
    (b) => b.textContent === label,
  ) as HTMLButtonElement;
const submitted = (box: Element) => [...new FormData(box.querySelector("form") as HTMLFormElement)];

async function mount(ui: ReactElement) {
  const screen = await render(ui);
  return { screen, box: screen.container };
}

describe("dateRangePresets", () => {
  test("counts from the day it is read, today included", () => {
    const got = Object.fromEntries(
      dateRangePresets({ today: "Hari ini" }, () => new Date(2027, 0, 1, 15)).map((p) => {
        const { start, end } = typeof p.range === "function" ? p.range() : p.range;
        return [p.label, `${toISODate(start as Date)} ${toISODate(end as Date)}`];
      }),
    );
    expect(got).toEqual({
      "Hari ini": "2027-01-01 2027-01-01",
      Yesterday: "2026-12-31 2026-12-31",
      "Last 7 days": "2026-12-26 2027-01-01",
      "Last 30 days": "2026-12-03 2027-01-01",
      "This month": "2027-01-01 2027-01-01",
      "Last month": "2026-12-01 2026-12-31",
    });
  });
});

describe("DateRangePicker", () => {
  test("shows the placeholder, then the range through formatRange", async () => {
    const { box, screen } = await mount(<DateRangePicker.Root />);
    expect(trigger(box).textContent).toBe("Pick a date range");
    await screen.rerender(<DateRangePicker.Root value={RANGE} locale="id-ID" />);
    expect(trigger(box).textContent).toBe(medium(RANGE.start, RANGE.end, "id-ID"));
  });

  test("first press starts, second ends and swaps, then it closes and reports once", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <form>
        <DateRangePicker.Root name="period" defaultValue={RANGE} onValueChange={change} />
      </form>,
    );
    await userEvent.click(trigger(box));
    await userEvent.click(dayButton(day(2026, 11, 15)));
    expect(change).not.toHaveBeenCalled();
    expect(popup()).not.toBeNull();
    await userEvent.click(dayButton(day(2026, 11, 10)));
    await expect.poll(popup).toBeNull();
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0]?.[1].reason).toBe("day-press");
    await expect.poll(() => document.activeElement).toBe(trigger(box));
    expect(submitted(box)).toEqual([
      ["period-start", "2026-12-10"],
      ["period-end", "2026-12-15"],
    ]);
  });

  test("closing after only a start keeps the value", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <DateRangePicker.Root defaultValue={RANGE} onValueChange={change} />,
    );
    await userEvent.click(trigger(box));
    await userEvent.click(dayButton(day(2026, 11, 15)));
    await userEvent.keyboard("{Escape}");
    await expect.poll(popup).toBeNull();
    expect(change).not.toHaveBeenCalled();
    expect(trigger(box).textContent).toBe(medium(RANGE.start, RANGE.end));
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    expect(dayButton(day(2026, 11, 22)).hasAttribute("data-range-end")).toBe(true);
  });

  test("a preset applies, closes, and shows as pressed; one outside min is off", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <DateRangePicker.Root presets={presets} min={day(2026, 11, 1)} onValueChange={change} />,
    );
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    expect(preset("Last month").getAttribute("aria-disabled")).toBe("true");
    await userEvent.click(preset("Last month"), { force: true });
    expect(change).not.toHaveBeenCalled();
    await userEvent.click(preset("Last 7 days"));
    await expect.poll(popup).toBeNull();
    expect(change.mock.calls[0]?.[1].reason).toBe("preset-press");
    expect(trigger(box).textContent).toBe(medium(day(2026, 11, 16), day(2026, 11, 22)));
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    expect(preset("Last 7 days").getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector("[role=group]")?.getAttribute("aria-label")).toBe("Presets");
  });

  test("two months on a wide screen and one on a phone", async () => {
    onTestFinished(() => page.viewport(1280, 800));
    const { box } = await mount(<DateRangePicker.Root defaultValue={RANGE} presets={presets} />);
    const months = () => popup()?.querySelectorAll("[data-slot=calendar-month]").length;
    await userEvent.click(trigger(box));
    await expect.poll(months).toBe(2);
    await page.viewport(390, 800);
    await expect.poll(months).toBe(1);
    const width = () => popup()?.getBoundingClientRect().width ?? 999;
    await expect.poll(width).toBeLessThanOrEqual(390);
  });

  test("in a Form: required until both ends, the ISO interval as its value", async () => {
    const submit = vi.fn();
    const { box } = await mount(
      <Form onFormSubmit={submit}>
        <Field.Root name="period">
          <Field.Label>Period</Field.Label>
          <DateRangePicker.Root required presets={presets} />
          <Field.Error match="valueMissing">Choose a period</Field.Error>
        </Field.Root>
        <button type="submit">Show</button>
      </Form>,
    );
    await userEvent.click(box.querySelector("button[type=submit]") as Element);
    expect(submit).not.toHaveBeenCalled();
    await expect.poll(() => box.textContent).toContain("Choose a period");
    await userEvent.click(trigger(box));
    await userEvent.click(preset("Today"));
    await expect.poll(() => trigger(box).hasAttribute("data-invalid")).toBe(false);
    await userEvent.click(box.querySelector("button[type=submit]") as Element);
    expect(submit.mock.calls[0]?.[0]).toEqual({ period: "2026-12-22/2026-12-22" });
  });

  test("clearable empties both ends", async () => {
    const { box } = await mount(
      <form>
        <DateRangePicker.Root clearable name="p" defaultValue={RANGE} />
      </form>,
    );
    await userEvent.click(box.querySelector("[data-slot=date-range-picker-clear]") as Element);
    expect(trigger(box).textContent).toBe("Pick a date range");
    expect(submitted(box)).toEqual([
      ["p-start", ""],
      ["p-end", ""],
    ]);
  });

  test("has no axe violations open, light and dark", async () => {
    const { box } = await mount(
      <Field.Root>
        <Field.Label>Period</Field.Label>
        <DateRangePicker.Root defaultValue={RANGE} presets={presets} />
      </Field.Root>,
    );
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    await expect.poll(() => popup()?.hasAttribute("data-starting-style")).toBe(false);
    await Promise.all(document.getAnimations().map((a) => a.finished));
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect((await axeReport(popup() as Element)).violations).toEqual([]);
    }
    root.removeAttribute("data-theme");
  });

  test("renders on the server", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToString(<DateRangePicker.Root name="p" defaultValue={RANGE} />);
    expect(html).toContain('value="2026-12-22"');
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test("hydrates when the server's Intl spaces the range differently", async () => {
    const field = <DateRangePicker.Root aria-label="Period" defaultValue={RANGE} />;
    const html = renderToString(field);
    // Node and browsers disagree on the spaces around the dash.
    const other = html.replace(/\s–\s/, "\u200a–\u200a");
    expect(other).not.toBe(html);
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = other;
    const failed = vi.fn();
    const root = hydrateRoot(host, field, { onRecoverableError: failed });
    onTestFinished(() => {
      root.unmount();
      host.remove();
    });
    await expect.poll(() => host.querySelector('[role="combobox"]')).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(failed).not.toHaveBeenCalled();
  });
});
