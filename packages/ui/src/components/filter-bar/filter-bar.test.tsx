import { type ReactElement, useState } from "react";
import { flushSync } from "react-dom";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { timerFrames } from "../../../test/timer-frames.ts";
import css from "./filter-bar.css?raw";
import type { Filter, FilterField } from "./filter-items";
import { FilterBar, type FilterBarRootProps } from "./index";

interface Task {
  status: string;
  due: string;
}

const fields: FilterField<Task>[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    options: [
      { value: "todo", label: "To do" },
      { value: "doing", label: "In progress" },
      { value: "done", label: "Done" },
    ],
    getValue: (task) => task.status,
  },
  {
    id: "priority",
    label: "Priority",
    type: "options",
    options: ["Low", "High"],
    getValue: () => null,
  },
  { id: "due", label: "Due date", type: "date", getValue: (task) => task.due },
];

const STATUS: Filter = { id: "a", field: "status", operator: "is", value: ["todo"] };
const PRIORITY: Filter = { id: "b", field: "priority", operator: "is", value: ["High"] };
const DUE: Filter = { id: "c", field: "due", operator: "before", value: ["2026-12-24"] };

const q = <T extends HTMLElement = HTMLElement>(slot: string) =>
  document.querySelector(`[data-slot="filter-bar-${slot}"]`) as T;
const all = (slot: string) => [
  ...document.querySelectorAll<HTMLElement>(`[data-slot="filter-bar-${slot}"]:not([data-leaving])`),
];
const chips = () => all("chip").map((chip) => chip.textContent);
const option = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (el) => el.textContent === name,
  ) as HTMLElement;
const menuItem = (name: string) =>
  [...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].find(
    (el) => el.textContent === name,
  ) as HTMLElement;
const popup = () => document.querySelector<HTMLElement>('[data-slot="popover-popup"]');
const closed = () => expect.poll(popup).toBeNull();

async function openAdd() {
  await userEvent.click(q("add"));
  await expect.poll(popup).not.toBeNull();
  await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
}

function Bar(props: Partial<FilterBarRootProps<Task>>): ReactElement {
  return <FilterBar.Root fields={fields} {...props} />;
}

describe("Filter Bar", () => {
  // The browser's own frames again, for a test that counts them or needs a ResizeObserver.
  let ownFrames: () => void;
  beforeEach(() => {
    ownFrames = timerFrames();
  });

  test("one data-driven line draws the Filter button alone", async () => {
    await render(<Bar />);
    expect(q("add").textContent).toBe("Filter");
    expect(all("chip")).toHaveLength(0);
    expect(q("clear")).toBeNull();
    expect(document.querySelector('[data-slot="filter-bar"]')?.hasAttribute("data-empty")).toBe(
      true,
    );
  });

  test("Filter lists the fields, then a field's options, in one panel", async () => {
    const change = vi.fn();
    await render(<Bar onValueChange={change} />);
    await openAdd();
    const panel = popup();
    expect(panel?.getAttribute("aria-label")).toBe("Filter");
    await userEvent.click(option("Status"));
    await expect.poll(() => option("Done")).not.toBeUndefined();
    expect(popup()).toBe(panel);
    await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
    await userEvent.click(option("To do"));
    await userEvent.click(option("Done"));
    expect(change).toHaveBeenLastCalledWith([
      expect.objectContaining({ field: "status", operator: "is", value: ["todo", "done"] }),
    ]);
    expect(popup()).toBe(panel);
    expect(chips()).toEqual(["Statusis any ofTo do, Done"]);
    expect(q("add").textContent).toBe("Filter 1");
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect.poll(() => document.activeElement).toBe(q("add"));
  });

  test("the search narrows the fields, and the keyboard picks", async () => {
    await render(<Bar />);
    q("add").focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
    await userEvent.keyboard("prio");
    await expect.poll(() => document.querySelectorAll('[role="option"]').length).toBe(1);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => option("High")).not.toBeUndefined();
    await expect.poll(() => document.activeElement?.tagName).toBe("INPUT");
    await userEvent.keyboard("hi");
    await expect.poll(() => document.querySelectorAll('[role="option"]').length).toBe(1);
    await userEvent.keyboard("{Enter}");
    await expect.poll(chips).toEqual(["PriorityisHigh"]);
  });

  test("picking an options field again edits its filter; unpicking all removes it", async () => {
    await render(<Bar defaultValue={[STATUS]} />);
    await openAdd();
    await userEvent.click(option("Status"));
    await expect.poll(() => option("To do")?.getAttribute("aria-selected")).toBe("true");
    await userEvent.click(option("To do"));
    await expect.poll(chips).toEqual([]);
  });

  test("a date is picked from a calendar, which closes the panel", async () => {
    const change = vi.fn();
    await render(<Bar defaultValue={[DUE]} onValueChange={change} />);
    expect(q("value").textContent).toBe("Dec 24, 2026");
    await userEvent.click(q("value"));
    await expect.poll(popup).not.toBeNull();
    await expect.poll(() => (document.activeElement as HTMLElement | null)?.textContent).toBe("24");
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await closed();
    expect(change).toHaveBeenLastCalledWith([{ ...DUE, value: ["2026-12-25"] }]);
    expect(q("value").textContent).toBe("Dec 25, 2026");
  });

  test("adding a date starts with 'on'", async () => {
    const change = vi.fn();
    await render(<Bar onValueChange={change} />);
    await openAdd();
    await userEvent.click(option("Due date"));
    await expect.poll(() => document.querySelector('[role="grid"]')).not.toBeNull();
    await expect.poll(() => popup()?.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Enter}");
    await closed();
    expect(change).toHaveBeenLastCalledWith([
      expect.objectContaining({ field: "due", operator: "on" }),
    ]);
  });

  test("the operator segment changes the operator", async () => {
    const change = vi.fn();
    await render(<Bar defaultValue={[STATUS, DUE]} onValueChange={change} />);
    const [status, due] = all("operator") as [HTMLElement, HTMLElement];
    expect(status.textContent).toBe("is");
    await userEvent.click(status);
    await expect.poll(() => menuItem("is not")).not.toBeUndefined();
    await userEvent.click(menuItem("is not"));
    expect(change).toHaveBeenLastCalledWith([{ ...STATUS, operator: "is-not" }, DUE]);
    await expect.poll(() => menuItem("is not")).toBeUndefined();
    await userEvent.click(due);
    await expect.poll(() => menuItem("after")).not.toBeUndefined();
    expect(menuItem("on")).not.toBeUndefined();
  });

  test("the field is plain text, and the segments that act say what they do", async () => {
    await render(<Bar defaultValue={[STATUS, DUE]} />);
    expect(q("field").tagName).toBe("SPAN");
    expect(q("field").textContent).toBe("Status");
    expect(all("operator").map((el) => el.getAttribute("aria-label"))).toEqual([
      "Operator: is",
      "Operator: before",
    ]);
    expect(all("value").map((el) => el.getAttribute("aria-label"))).toEqual([
      "Values: To do",
      "Values: Dec 24, 2026",
    ]);
  });

  test("Filter counts only the filters that narrow the list", async () => {
    await render(
      <Bar
        defaultValue={[
          STATUS,
          { ...PRIORITY, value: [] },
          { id: "x", field: "gone", operator: "is", value: ["1"] },
          { ...DUE, value: ["2026-02-30"] },
        ]}
      />,
    );
    expect(q("add").textContent).toBe("Filter 1");
  });

  test("a date that is no day shows as it is written", async () => {
    await render(<Bar defaultValue={[{ ...DUE, value: ["2026-02-30"] }]} />);
    expect(q("value").textContent).toBe("2026-02-30");
    await userEvent.click(q("value"));
    await expect.poll(popup).not.toBeNull();
    expect(document.querySelector('[data-slot="calendar-day"][aria-selected="true"]')).toBeNull();
  });

  test("options with one label are rows of their own", async () => {
    const error = vi.spyOn(console, "error");
    const change = vi.fn();
    await render(
      <FilterBar.Root
        onValueChange={change}
        fields={[
          {
            id: "owner",
            label: "Owner",
            type: "options",
            options: [
              { id: "1", label: "Sam" },
              { id: "2", label: "Sam" },
            ],
            getValue: () => null,
          },
        ]}
      />,
    );
    await openAdd();
    await userEvent.click(option("Owner"));
    await expect.poll(() => document.querySelectorAll('[role="option"]').length).toBe(2);
    await userEvent.click(
      document.querySelectorAll<HTMLElement>('[role="option"]')[1] as HTMLElement,
    );
    expect(change).toHaveBeenLastCalledWith([expect.objectContaining({ value: ["2"] })]);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test("the app's data attributes do not replace the ones focus is found by", async () => {
    const own = { "data-slot": "mine", "data-flip": "mine" };
    await render(
      <FilterBar.Root fields={fields} defaultValue={[STATUS]}>
        <FilterBar.Add {...own} />
        <FilterBar.Chips>{(filter) => <FilterBar.Chip filter={filter} {...own} />}</FilterBar.Chips>
        <FilterBar.Clear {...own} />
      </FilterBar.Root>,
    );
    expect(q("add")).not.toBeNull();
    expect(q("chip").getAttribute("data-flip")).toBe("a");
    expect(q("clear").getAttribute("data-flip")).toBe("clear");
  });

  test("the chips are measured only when the filters change", { timeout: 60_000 }, async () => {
    // A ResizeObserver reports only when the browser draws.
    ownFrames();
    function App() {
      const [count, setCount] = useState(0);
      return (
        <>
          <Bar value={[{ ...STATUS }]} data-count={count} />
          <button type="button" onClick={() => setCount(count + 1)}>
            Again
          </button>
        </>
      );
    }
    const screen = await render(<App />);
    const again = screen.getByRole("button", { name: "Again" }).element() as HTMLElement;
    // The observer reports once when it starts.
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
    const read = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get");
    flushSync(() => again.click());
    expect(q("chip").closest("[data-count]")?.getAttribute("data-count")).toBe("1");
    expect(read).not.toHaveBeenCalled();
    read.mockRestore();
  });

  test("a filter left without a value goes when its panel closes", async () => {
    await render(<Bar defaultValue={[STATUS, PRIORITY]} />);
    await userEvent.click(all("value")[0] as HTMLElement);
    await expect.poll(() => option("To do")).not.toBeUndefined();
    await userEvent.click(option("To do"));
    expect(all("chip")).toHaveLength(2);
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect.poll(chips).toEqual(["PriorityisHigh"]);
    await expect.poll(() => document.activeElement).toBe(q("operator"));
  });

  test("remove moves focus to the next chip, or to Filter; Clear removes all", async () => {
    await render(<Bar defaultValue={[STATUS, PRIORITY, DUE]} />);
    expect(q("remove").getAttribute("aria-label")).toBe("Remove Status filter");
    await userEvent.click(q("remove"));
    expect(all("chip")).toHaveLength(2);
    expect(document.activeElement).toBe(all("operator")[0]);
    await userEvent.click(all("remove")[1] as HTMLElement);
    expect(document.activeElement).toBe(q("add"));
    await userEvent.click(q("clear"));
    expect(all("chip")).toHaveLength(0);
    expect(document.activeElement).toBe(q("add"));
  });

  test("controlled: the app holds the value and can refuse or reset it", async () => {
    const change = vi.fn();
    function App() {
      const [value, setValue] = useState<readonly Filter[]>([STATUS]);
      return (
        <>
          <Bar value={value} onValueChange={change} />
          <button type="button" onClick={() => setValue([PRIORITY, DUE])}>
            Reset
          </button>
        </>
      );
    }
    const screen = await render(<App />);
    await userEvent.click(q("remove"));
    expect(change).toHaveBeenLastCalledWith([]);
    expect(all("chip")).toHaveLength(1);
    await screen.getByRole("button", { name: "Reset" }).click();
    await expect.poll(() => all("chip").length).toBe(2);
  });

  test("chips for unknown fields are left out, and saved unknown values still show", async () => {
    await render(
      <Bar
        value={[
          { id: "x", field: "gone", operator: "is", value: ["1"] },
          { id: "y", field: "status", operator: "is", value: ["archived"] },
        ]}
      />,
    );
    expect(chips()).toEqual(["Statusisarchived"]);
  });

  test("three values or more show two and how many are left", async () => {
    await render(<Bar defaultValue={[{ ...STATUS, value: ["todo", "doing", "done"] }]} />);
    expect(q("value").textContent).toBe("To do, In progress+1");
  });

  test("labels and locale translate it", async () => {
    await render(
      <Bar
        defaultValue={[DUE]}
        locale="id-ID"
        labels={{
          filter: "Saring",
          clear: "Hapus",
          before: "sebelum",
          remove: (field) => `Hapus saringan ${field}`,
        }}
      />,
    );
    expect(q("add").textContent).toBe("Saring 1");
    expect(q("clear").textContent).toBe("Hapus");
    expect(q("operator").textContent).toBe("sebelum");
    expect(q("value").textContent).toBe("24 Des 2026");
    expect(q("remove").getAttribute("aria-label")).toBe("Hapus saringan Due date");
  });

  test("composed by hand, with a user's classes, styles, and render", async () => {
    await render(
      <FilterBar.Root fields={fields} defaultValue={[STATUS]} className="mine">
        <FilterBar.Chips>
          {(filter) => (
            <FilterBar.Chip filter={filter} style={{ marginBlockStart: 3 }}>
              <FilterBar.Operator className="op" />
              <FilterBar.Value>custom</FilterBar.Value>
              <FilterBar.Remove render={<button type="button" data-own="" />}>x</FilterBar.Remove>
            </FilterBar.Chip>
          )}
        </FilterBar.Chips>
        <FilterBar.Add variant="outline">More</FilterBar.Add>
      </FilterBar.Root>,
    );
    expect(chips()).toEqual(["iscustomx"]);
    expect(q("chip").style.marginBlockStart).toBe("3px");
    expect(q("operator").className).toContain("op");
    expect(q("remove").hasAttribute("data-own")).toBe(true);
    expect(q("add").getAttribute("data-variant")).toBe("outline");
    expect(document.querySelector(".mine")).not.toBeNull();
  });

  test("renders on the server", () => {
    const html = renderToString(<Bar defaultValue={[STATUS, DUE]} />);
    expect(html).toContain("Dec 24, 2026");
    expect(html).toContain("To do");
  });

  const rests = "nothing moves on mount; a chip that comes or goes animates, then rests";
  test(rests, { timeout: 60_000 }, async () => {
    ownFrames();
    function App() {
      const [value, setValue] = useState<Filter[]>([STATUS]);
      return <Bar value={value} onValueChange={setValue} />;
    }
    await render(<App />);
    expect(document.getAnimations()).toEqual([]);
    flushSync(() => q("remove").click());
    const ghost = document.querySelector<HTMLElement>("[data-leaving]");
    expect(ghost?.getAttribute("aria-hidden")).toBe("true");
    expect(ghost?.inert).toBe(true);
    for (const animation of document.getAnimations()) animation.finish();
    await expect.poll(() => document.querySelector("[data-leaving]")).toBeNull();
    await settle({ maxMs: 20_000 });
    await expect.poll(() => measureIdle(100)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("no axe violations, closed or open", async () => {
    await render(
      <div style={{ padding: 40 }}>
        <Bar defaultValue={[STATUS]} />
      </div>,
    );
    expect((await axeReport(document.body)).violations).toEqual([]);
    await openAdd();
    // Base UI's focus guards are hidden and focusable by design, as in Select.
    const own = (await axeReport(document.body)).violations.filter((violation) =>
      violation.nodes.some((node) => !node.includes("data-base-ui-focus-guard")),
    );
    expect(own).toEqual([]);
  });

  test("hover styles only where there is a fine pointer", () => {
    const outside = css.replace(
      /@media \(hover: hover\) and \(pointer: fine\) \{[\s\S]*?\n {2}\}/g,
      "",
    );
    expect(outside).not.toContain(":hover");
  });
});
