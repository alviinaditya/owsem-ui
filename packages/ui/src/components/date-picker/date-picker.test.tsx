import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { day, toISODate } from "../calendar/dates";
import { Field } from "../field/index";
import { Form } from "../form/index";
import { DatePicker } from "./index";

const root = document.documentElement;
const DATE = day(2026, 11, 9);
const full = (d: Date) => new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(d);

const trigger = (box: Element) =>
  box.querySelector<HTMLButtonElement>("[data-slot=date-picker-trigger]") as HTMLButtonElement;
const input = (box: Element) =>
  box.querySelector<HTMLInputElement>("[data-slot=date-picker-input]") as HTMLInputElement;
const popup = () => document.querySelector<HTMLElement>("[data-slot=date-picker-popup]");
const dayButton = (d: Date) =>
  document.querySelector<HTMLButtonElement>(
    `[data-slot=calendar-day][aria-label="${full(d)}"]`,
  ) as HTMLButtonElement;

async function mount(ui: ReactElement) {
  const screen = await render(ui);
  return { screen, box: screen.container };
}

describe("DatePicker", () => {
  test("shows the placeholder, then the medium date of the locale", async () => {
    const { box, screen } = await mount(<DatePicker.Root aria-label="x" />);
    expect(trigger(box).textContent).toBe("Pick a date");
    expect(trigger(box).getAttribute("role")).toBe("combobox");
    expect(trigger(box).getAttribute("aria-haspopup")).toBe("dialog");
    await screen.rerender(<DatePicker.Root value={DATE} locale="id-ID" />);
    expect(trigger(box).textContent).toBe("9 Des 2026");
  });

  test("opens on the chosen day, and a press chooses, closes, and returns focus", async () => {
    const change = vi.fn();
    const { box } = await mount(<DatePicker.Root defaultValue={DATE} onValueChange={change} />);
    await userEvent.click(trigger(box));
    await expect.poll(() => document.activeElement).toBe(dayButton(DATE));
    expect(popup()?.getAttribute("aria-label")).toBe("Choose date");
    await userEvent.click(dayButton(day(2026, 11, 12)));
    await expect.poll(popup).toBeNull();
    await expect.poll(() => document.activeElement).toBe(trigger(box));
    expect(toISODate(change.mock.calls[0]?.[0])).toBe("2026-12-12");
    expect(change.mock.calls[0]?.[1].reason).toBe("day-press");
    expect(trigger(box).textContent).toBe("Dec 12, 2026");
  });

  test("by keyboard: Enter opens, arrows move, Enter chooses; Escape returns focus", async () => {
    const { box } = await mount(<DatePicker.Root defaultValue={DATE} />);
    trigger(box).focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(dayButton(DATE));
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect.poll(popup).toBeNull();
    await expect.poll(() => document.activeElement).toBe(trigger(box));
    expect(trigger(box).textContent).toBe("Dec 10, 2026");
    await userEvent.keyboard("{Enter}");
    await expect.poll(popup).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect.poll(popup).toBeNull();
    await expect.poll(() => document.activeElement).toBe(trigger(box));
  });

  test("a canceled change keeps the popover open", async () => {
    const { box } = await mount(
      <DatePicker.Root defaultValue={DATE} onValueChange={(_, d) => d.cancel()} />,
    );
    await userEvent.click(trigger(box));
    await userEvent.click(dayButton(day(2026, 11, 12)));
    expect(popup()).not.toBeNull();
    expect(trigger(box).textContent).toBe("Dec 9, 2026");
  });

  test("clearable: empties, reports it, and focuses the trigger", async () => {
    const change = vi.fn();
    const { box } = await mount(
      <DatePicker.Root clearable defaultValue={DATE} onValueChange={change} name="d" />,
    );
    const clear = () => box.querySelector<HTMLButtonElement>("[data-slot=date-picker-clear]");
    expect(clear()?.getAttribute("aria-label")).toBe("Clear date");
    await userEvent.click(clear() as Element);
    expect(change.mock.calls[0]?.[0]).toBeNull();
    expect(change.mock.calls[0]?.[1].reason).toBe("clear-press");
    expect(clear()).toBeNull();
    expect(document.activeElement).toBe(trigger(box));
    expect(input(box).value).toBe("");
  });

  test("disabled and readOnly do not open, and hide the clear button", async () => {
    const { box, screen } = await mount(<DatePicker.Root clearable readOnly value={DATE} />);
    await userEvent.click(trigger(box));
    expect(popup()).toBeNull();
    expect(trigger(box).getAttribute("aria-readonly")).toBe("true");
    expect(box.querySelector("[data-slot=date-picker-clear]")).toBeNull();
    await screen.rerender(<DatePicker.Root clearable disabled value={DATE} />);
    expect(trigger(box).disabled).toBe(true);
    expect(box.querySelector("[data-slot=date-picker-clear]")).toBeNull();
  });

  test("a form submits the ISO date under its name", async () => {
    const { box } = await mount(
      <form>
        <DatePicker.Root name="day" defaultValue={DATE} />
      </form>,
    );
    const data = () => new FormData(box.querySelector("form") as HTMLFormElement);
    expect([...data()]).toEqual([["day", "2026-12-09"]]);
  });

  test("required blocks a plain form, and focus goes to the trigger", async () => {
    const submit = vi.fn((event) => event.preventDefault());
    const { box } = await mount(
      <form onSubmit={submit}>
        <DatePicker.Root name="day" required />
        <button type="submit">Save</button>
      </form>,
    );
    await userEvent.click(box.querySelector("button[type=submit]") as Element);
    expect(submit).not.toHaveBeenCalled();
    expect(input(box).validity.valueMissing).toBe(true);
    await expect.poll(() => document.activeElement).toBe(trigger(box));
  });

  test("in a Field: named, described, invalid until chosen, and validated", async () => {
    const submit = vi.fn();
    const { box } = await mount(
      <Form onFormSubmit={submit}>
        <Field.Root name="day">
          <Field.Label>Report date</Field.Label>
          <DatePicker.Root required />
          <Field.Description>Any day</Field.Description>
          <Field.Error match="valueMissing">Pick one</Field.Error>
        </Field.Root>
        <button type="submit">Save</button>
      </Form>,
    );
    const field = trigger(box);
    const label = box.querySelector("label") as HTMLLabelElement;
    expect(field.getAttribute("aria-labelledby")).toBe(label.id);
    expect(label.htmlFor).toBe(field.id);
    expect(field.getAttribute("aria-describedby")).toBeTruthy();
    await userEvent.click(box.querySelector("button[type=submit]") as Element);
    expect(submit).not.toHaveBeenCalled();
    await expect.poll(() => field.getAttribute("aria-invalid")).toBe("true");
    expect(field.hasAttribute("data-invalid")).toBe(true);
    expect(box.textContent).toContain("Pick one");
    await expect.poll(() => document.activeElement).toBe(field);
    await userEvent.click(field);
    await userEvent.click(
      document.querySelector("[data-slot=calendar-day][data-today]") as Element,
    );
    await expect.poll(() => field.hasAttribute("data-invalid")).toBe(false);
    await userEvent.click(box.querySelector("button[type=submit]") as Element);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit.mock.calls[0]?.[0]).toEqual({ day: toISODate(new Date()) });
  });

  test("Field.Root validate gets the ISO string, and Form errors show by name", async () => {
    const validate = vi.fn((value: unknown) => (value === "2026-12-12" ? "Closed that day" : null));
    const { box } = await mount(
      <Form>
        <Field.Root name="day" validate={validate} validationMode="onChange">
          <Field.Label>Day</Field.Label>
          <DatePicker.Root defaultValue={DATE} />
          <Field.Error />
        </Field.Root>
      </Form>,
    );
    await userEvent.click(trigger(box));
    await userEvent.click(dayButton(day(2026, 11, 12)));
    await expect.poll(() => box.textContent).toContain("Closed that day");
    expect(validate.mock.calls.at(-1)?.[0]).toBe("2026-12-12");
  });

  test("a disabled Field disables the picker", async () => {
    const { box } = await mount(
      <Field.Root disabled>
        <Field.Label>Day</Field.Label>
        <DatePicker.Root clearable defaultValue={DATE} name="day" />
      </Field.Root>,
    );
    expect(trigger(box).disabled).toBe(true);
    const clear = box.querySelector("[data-slot=date-picker-clear]");
    expect(clear && getComputedStyle(clear).display).toBe("none");
  });

  test("calendar props reach the calendar, and parts compose", async () => {
    const ref = createRef<HTMLDivElement>();
    const { box } = await mount(
      <DatePicker.Root ref={ref} className="mine" defaultValue={DATE} min={day(2026, 11, 5)}>
        <DatePicker.Trigger className="t" />
        <DatePicker.Popup>
          <p>Note</p>
          <DatePicker.Calendar />
        </DatePicker.Popup>
      </DatePicker.Root>,
    );
    expect(ref.current?.classList.contains("mine")).toBe(true);
    expect(trigger(box).classList.contains("t")).toBe(true);
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    expect(popup()?.textContent).toContain("Note");
    expect(dayButton(day(2026, 11, 4)).getAttribute("aria-disabled")).toBe("true");
  });

  test("has no axe violations open, light and dark, and nothing runs at rest", async () => {
    const { box } = await mount(
      <Field.Root>
        <Field.Label>Day</Field.Label>
        <DatePicker.Root clearable defaultValue={DATE} />
      </Field.Root>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect((await axeReport(box)).violations).toEqual([]);
    }
    await userEvent.click(trigger(box));
    await expect.poll(popup).not.toBeNull();
    await expect.poll(() => popup()?.hasAttribute("data-starting-style")).toBe(false);
    await Promise.all(document.getAnimations().map((a) => a.finished));
    for (const theme of ["dark", "light"]) {
      root.dataset.theme = theme;
      expect((await axeReport(popup() as Element)).violations).toEqual([]);
    }
    root.removeAttribute("data-theme");
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("renders on the server", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToString(<DatePicker.Root name="day" defaultValue={DATE} />);
    expect(html).toContain("Dec 9, 2026");
    expect(html).toContain('value="2026-12-09"');
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
