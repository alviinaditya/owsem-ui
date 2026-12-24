import { type ReactElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { timerFrames } from "../../../test/timer-frames.ts";
import { Field } from "../field";
import { SelectPanel, type SelectPanelRootProps } from "./index";
import css from "./select-panel.css?raw";

interface Status {
  id: string;
  label: string;
}

const STATUSES: Status[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "review", label: "In review" },
  { id: "done", label: "Done" },
];
const [TODO, DOING, REVIEW, DONE] = STATUSES as [Status, Status, Status, Status];

const q = <T extends HTMLElement = HTMLElement>(slot: string) =>
  document.querySelector(`[data-slot="select-panel-${slot}"]`) as T;
const all = (slot: string) => [
  ...document.querySelectorAll<HTMLElement>(`[data-slot="select-panel-${slot}"]`),
];
const options = () => [...document.querySelectorAll('[role="option"]')].map((el) => el.textContent);
const trigger = () => q<HTMLButtonElement>("trigger");
const input = () => q<HTMLInputElement>("input");

async function open(el: HTMLElement = trigger()) {
  await userEvent.click(el);
  await expect.poll(() => q("popup")).not.toBeNull();
  await expect.poll(() => document.activeElement).toBe(input());
}

const closed = () => expect.poll(() => q("popup")).toBeNull();

/** Waits for a popup to be at rest; Base UI drops its starting style a frame after it mounts. */
async function land() {
  await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
  for (const animation of document.getAnimations()) animation.finish();
}

function Single(props: Partial<SelectPanelRootProps<Status>>): ReactElement {
  return <SelectPanel.Root items={STATUSES} aria-label="Status" {...props} />;
}

function Multi(props: Partial<SelectPanelRootProps<Status, true>>): ReactElement {
  return <SelectPanel.Root items={STATUSES} aria-label="Status" multiple {...props} />;
}

describe("Select Panel", () => {
  // The browser's own frames again, for a test that counts them.
  let ownFrames: () => void;
  beforeEach(() => {
    ownFrames = timerFrames();
  });

  test("one data-driven line draws a named trigger with the placeholder", async () => {
    await render(<Single />);
    expect(trigger().textContent).toBe("Select");
    expect(trigger().getAttribute("role")).toBe("combobox");
    expect(trigger().getAttribute("aria-label")).toBe("Status");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("data-variant")).toBe("ghost");
    expect(trigger().hasAttribute("data-placeholder")).toBe(true);
    expect(q("value").hasAttribute("data-placeholder")).toBe(true);
    expect(trigger().hasAttribute("data-open")).toBe(false);
  });

  test("opens with focus in the search field, and a pick closes it and returns focus", async () => {
    const change = vi.fn();
    await render(<Single onValueChange={change} />);
    await open();
    expect(trigger().hasAttribute("data-open")).toBe(true);
    expect(q("popup").hasAttribute("data-open")).toBe(true);
    expect(q("popup").getAttribute("role")).toBe("dialog");
    expect(q("popup").getAttribute("aria-label")).toBe("Status");
    expect(input().getAttribute("aria-label")).toBe("Search");
    expect(input().placeholder).toBe("Search…");
    expect(options()).toEqual(["To do", "In progress", "In review", "Done"]);

    await userEvent.click(all("item")[1] as HTMLElement);
    await closed();
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.calls[0]?.[0]).toBe(DOING);
    expect(trigger().textContent).toBe("In progress");
    expect(trigger().hasAttribute("data-placeholder")).toBe(false);
    await expect.poll(() => document.activeElement).toBe(trigger());
  });

  test("the keyboard: typing filters, arrows move, Enter picks, Escape closes", async () => {
    const change = vi.fn();
    await render(<Single onValueChange={change} />);
    trigger().focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => document.activeElement).toBe(input());
    await userEvent.keyboard("in ");
    await expect.poll(options).toEqual(["In progress", "In review"]);
    // The first match is lit as it is typed.
    await expect
      .poll(() => document.querySelector("[role=option][data-highlighted]")?.textContent)
      .toBe("In progress");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await closed();
    expect(change.mock.calls[0]?.[0]).toBe(REVIEW);
    await expect.poll(() => document.activeElement).toBe(trigger());

    // The search starts over, and the pick carries a check.
    await userEvent.keyboard("{ArrowDown}");
    await expect.poll(() => document.activeElement).toBe(input());
    await expect.poll(() => options().length).toBe(4);
    expect(input().value).toBe("");
    const picked = document.querySelector("[role=option][aria-selected=true]");
    expect(picked?.textContent).toBe("In review");
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect.poll(() => document.activeElement).toBe(trigger());
    expect(change).toHaveBeenCalledTimes(1);
  });

  test("nothing matching says so, and the panel stays", async () => {
    await render(<Single labels={{ empty: "Nothing here" }} />);
    await open();
    await userEvent.keyboard("zzz");
    await expect.poll(() => q("empty").textContent).toBe("Nothing here");
    expect(q("popup").hasAttribute("data-empty")).toBe(true);
    expect(getComputedStyle(q("popup")).display).toBe("flex");
    expect(options()).toEqual([]);
  });

  test("multiple stays open and toggles, and the trigger sums the picks up", async () => {
    const change = vi.fn();
    await render(<Multi onValueChange={change} />);
    expect(trigger().hasAttribute("data-multiple")).toBe(true);
    await open();
    expect(q("popup").hasAttribute("data-multiple")).toBe(true);
    await userEvent.click(all("item")[0] as HTMLElement);
    await expect.poll(() => q("value").textContent).toBe("To do");
    await userEvent.click(all("item")[1] as HTMLElement);
    await expect.poll(() => q("value").textContent).toBe("To do, In progress");
    await userEvent.click(all("item")[2] as HTMLElement);
    await userEvent.click(all("item")[3] as HTMLElement);
    await expect.poll(() => q("value").textContent).toBe("To do, In progress+2");
    expect(q("more").textContent).toBe("+2");
    expect(q("popup")).not.toBeNull();
    expect(change.mock.calls.at(-1)?.[0]).toEqual([TODO, DOING, REVIEW, DONE]);
    await userEvent.click(all("item")[0] as HTMLElement);
    await expect.poll(() => q("value").textContent).toBe("In progress, In review+1");
    expect(all("item")[0]?.getAttribute("aria-selected")).toBe("false");
    await userEvent.keyboard("{Escape}");
    await closed();
  });

  test("controlled: the value and the open state follow the app", async () => {
    function App(): ReactElement {
      const [value, setValue] = useState<Status | null>(TODO);
      const [isOpen, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setValue(DONE)}>
            Finish
          </button>
          <button type="button" onClick={() => setOpen(true)}>
            Show
          </button>
          <Single value={value} onValueChange={setValue} open={isOpen} onOpenChange={setOpen} />
          <output>{value?.id}</output>
        </>
      );
    }
    const screen = await render(<App />);
    expect(trigger().textContent).toBe("To do");
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    await expect.poll(() => trigger().textContent).toBe("Done");
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    await expect.poll(() => q("popup")).not.toBeNull();
    await userEvent.click(all("item")[1] as HTMLElement);
    await closed();
    expect(document.querySelector("output")?.textContent).toBe("doing");
  });

  test("a canceled change keeps the value", async () => {
    await render(<Single defaultValue={TODO} onValueChange={(_, details) => details.cancel()} />);
    await open();
    await userEvent.click(all("item")[3] as HTMLElement);
    expect(trigger().textContent).toBe("To do");
  });

  test("onCreate: an item made from what was typed, picked when it is returned", async () => {
    function App({ multiple }: { multiple: boolean }): ReactElement {
      const [items, setItems] = useState(STATUSES);
      const onCreate = (query: string) => {
        const made = { id: query, label: query };
        setItems((now) => [...now, made]);
        return made;
      };
      return multiple ? (
        <Multi items={items} onCreate={onCreate} />
      ) : (
        <Single items={items} onCreate={onCreate} />
      );
    }
    for (const multiple of [false, true]) {
      const screen = await render(<App multiple={multiple} />);
      await open();
      expect(q("create")).toBeNull();
      // A label that is there already, whatever its case, is not offered again.
      await userEvent.keyboard("done");
      await expect.poll(options).toEqual(["Done"]);
      expect(q("create")).toBeNull();
      await userEvent.clear(input());
      await userEvent.keyboard("Blocked");
      await expect.poll(options).toEqual(["Create “Blocked”"]);
      await userEvent.keyboard("{Enter}");
      await expect.poll(() => q("value").textContent).toBe("Blocked");
      if (multiple) {
        await expect.poll(() => q("popup")).not.toBeNull();
        await userEvent.keyboard("{Escape}");
      }
      await closed();
      await open();
      await expect.poll(() => options().at(-1)).toBe("Blocked");
      expect(document.querySelector("[role=option][aria-selected=true]")?.textContent).toBe(
        "Blocked",
      );
      await userEvent.keyboard("{Escape}");
      await closed();
      await screen.unmount();
    }
  });

  test("Create sits after the matches, and onCreate may take it from there", async () => {
    const create = vi.fn();
    const change = vi.fn();
    await render(
      <Single onCreate={create} onValueChange={change} labels={{ create: (t) => `New ${t}` }} />,
    );
    await open();
    await userEvent.keyboard("In");
    await expect.poll(options).toEqual(["In progress", "In review", "New In"]);
    await userEvent.click(q("create"));
    await closed();
    expect(create).toHaveBeenCalledWith("In");
    expect(change).not.toHaveBeenCalled();
    expect(trigger().textContent).toBe("Select");
  });

  test("a custom filter keeps the Create item", async () => {
    await render(<Single onCreate={() => {}} filter={() => false} />);
    await open();
    await userEvent.keyboard("x");
    await expect.poll(options).toEqual(["Create “x”"]);
  });

  test("groups of items, with headings and Create after them", async () => {
    await render(
      <SelectPanel.Root
        aria-label="Status"
        items={[
          { label: "Open", items: [TODO, DOING] },
          { label: "Closed", items: [DONE] },
        ]}
        defaultValue={DONE}
        onCreate={() => {}}
      />,
    );
    await open();
    const headings = () =>
      [...document.querySelectorAll('[data-slot="combobox-group-label"]')].map(
        (el) => el.textContent,
      );
    expect(headings()).toEqual(["Open", "Closed"]);
    expect(document.querySelectorAll('[data-slot="combobox-separator"]')).toHaveLength(1);
    await userEvent.keyboard("do");
    await expect.poll(headings).toEqual(["Open", "Closed"]);
    await expect.poll(options).toEqual(["To do", "Done", "Create “do”"]);
  });

  test("getLabel, renderItem, and renderValue take any item", async () => {
    const people = [
      { id: 1, name: "Rani" },
      { id: 2, name: "Bagus" },
    ];
    const screen = await render(
      <SelectPanel.Root
        aria-label="Assignee"
        items={people}
        getLabel={(person) => person.name}
        renderItem={(person, { selected }) => (
          <>
            <i>{person.id}</i> {person.name}
            {selected ? <b>you</b> : null}
          </>
        )}
        renderValue={(person) => <em>{person.name}</em>}
        defaultValue={people[1]}
      />,
    );
    expect(q("value").innerHTML).toBe("<em>Bagus</em>");
    await open();
    expect(options()).toEqual(["1 Rani", "2 Bagusyou"]);
    await userEvent.keyboard("ran");
    await expect.poll(options).toEqual(["1 Rani"]);
    await screen.unmount();
  });

  test("isItemEqualToValue matches a value that is another object", async () => {
    await render(<Single value={{ ...REVIEW }} isItemEqualToValue={(a, b) => a.id === b.id} />);
    await open();
    expect(document.querySelector("[role=option][aria-selected=true]")?.textContent).toBe(
      "In review",
    );
  });

  test("composed parts: a trigger of its own, and a panel without a search", async () => {
    await render(
      <SelectPanel.Root items={STATUSES} aria-label="Status">
        <SelectPanel.Trigger variant="outline" size="sm" className="mine">
          <SelectPanel.Value>{(value: Status) => value.id}</SelectPanel.Value>
        </SelectPanel.Trigger>
        <SelectPanel.Popup>
          <SelectPanel.List>
            {(status: Status) => (
              <SelectPanel.Item key={status.id} value={status} indicator={null}>
                {status.id}
              </SelectPanel.Item>
            )}
          </SelectPanel.List>
        </SelectPanel.Popup>
      </SelectPanel.Root>,
    );
    expect(trigger().getAttribute("data-variant")).toBe("outline");
    expect(trigger().getAttribute("data-size")).toBe("sm");
    expect(trigger().className).toContain("mine");
    await userEvent.click(trigger());
    await expect.poll(options).toEqual(["todo", "doing", "review", "done"]);
    expect(q("input")).toBeNull();
    expect(document.querySelector('[data-slot="combobox-item-indicator"]')).toBeNull();
    await userEvent.click(all("item")[2] as HTMLElement);
    await expect.poll(() => q("value").textContent).toBe("review");
  });

  test("in a Field: the label names it, the form gets the value, invalid tints it", async () => {
    const seen: unknown[] = [];
    await render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          seen.push(new FormData(event.currentTarget).getAll("status"));
          seen.push(new FormData(event.currentTarget).getAll("tags"));
        }}
      >
        <Field.Root name="status" invalid>
          <Field.Label>Status</Field.Label>
          <SelectPanel.Root
            items={STATUSES}
            defaultValue={DOING}
            itemToStringValue={(status) => status.id}
          />
        </Field.Root>
        <SelectPanel.Root
          aria-label="Tags"
          name="tags"
          multiple
          items={["a", "b", "c"]}
          defaultValue={["a", "c"]}
        />
        <button type="submit">Save</button>
      </form>,
    );
    const [status] = all("trigger") as [HTMLElement];
    const label = document.querySelector("label") as HTMLElement;
    expect(status.getAttribute("aria-labelledby")).toBe(label.id);
    expect(status.hasAttribute("data-invalid")).toBe(true);
    expect(getComputedStyle(status, "::before").backgroundImage).toContain("gradient");
    expect(await axeReport(document.querySelector("form") as Element)).toEqual({
      violations: [],
      contrastUnknown: expect.anything(),
    });
    await userEvent.click(document.querySelector("button[type=submit]") as Element);
    expect(seen).toEqual([["doing"], ["a", "c"]]);
  });

  test("disabled and read-only keep the panel shut", async () => {
    await render(<Single disabled />);
    expect(trigger().disabled).toBe(true);
    expect(trigger().hasAttribute("data-disabled")).toBe(true);
    await userEvent.click(trigger(), { force: true });
    expect(q("popup")).toBeNull();
  });

  test("labels replace every word", async () => {
    await render(
      <Multi
        aria-label={undefined}
        aria-labelledby="name"
        placeholder="Pilih"
        searchPlaceholder="Cari…"
        defaultOpen
        labels={{ search: "Cari", more: (count) => `${count} lagi` }}
        defaultValue={[TODO, DOING, REVIEW]}
      />,
    );
    await expect.poll(() => q("input")).not.toBeNull();
    expect(input().placeholder).toBe("Cari…");
    expect(input().getAttribute("aria-label")).toBe("Cari");
    expect(q("popup").getAttribute("aria-label")).toBe("Cari");
    expect(q("more").textContent).toBe("1 lagi");
    expect(trigger().getAttribute("aria-labelledby")).toBe("name");
  });

  test("ref, className, and data-slot reach every part", async () => {
    const refs: Record<string, Element | null> = {};
    const keep = (name: string) => (el: Element | null) => {
      if (el) refs[name] = el;
    };
    await render(
      <SelectPanel.Root items={STATUSES} aria-label="Status" defaultOpen onCreate={() => {}}>
        <SelectPanel.Trigger ref={keep("trigger")} className="c-trigger">
          <SelectPanel.Value ref={keep("value")} className="c-value" />
        </SelectPanel.Trigger>
        <SelectPanel.Popup ref={keep("popup")} className="c-popup">
          <SelectPanel.Search ref={keep("input")} className="c-input" />
          <SelectPanel.Empty ref={keep("empty")} className="c-empty" />
          <SelectPanel.List
            ref={keep("list")}
            className="c-list"
            create={<SelectPanel.Create ref={keep("create")} className="c-create" />}
          >
            {(status: Status) => (
              <SelectPanel.Item
                key={status.id}
                value={status}
                ref={keep("item")}
                className="c-item"
              />
            )}
          </SelectPanel.List>
        </SelectPanel.Popup>
      </SelectPanel.Root>,
    );
    await expect.poll(() => q("item")).not.toBeNull();
    await userEvent.fill(input(), "In");
    await expect.poll(() => q("create")).not.toBeNull();
    for (const name of ["trigger", "value", "popup", "input", "empty", "list", "create", "item"]) {
      expect(refs[name]?.getAttribute("data-slot"), name).toBe(`select-panel-${name}`);
      expect(refs[name]?.classList.contains(`c-${name}`), name).toBe(true);
      expect(
        refs[name]?.classList.contains(`ow-select-panel__${name}`),
        `${name} block class`,
      ).toBe(true);
    }
  });

  test("a popup sits under the trigger, and follows its content between two widths", async () => {
    const long = "A label much longer than any panel should be, so it is cut at the end";
    const screen = await render(
      <div style={{ padding: 100 }}>
        <Single />
      </div>,
    );
    await open();
    await land();
    const panel = q("popup").getBoundingClientRect();
    const button = trigger().getBoundingClientRect();
    expect(panel.top).toBeCloseTo(button.bottom + 6, 0);
    expect(panel.left).toBeCloseTo(button.left, 0);
    expect(panel.width).toBeCloseTo(224, 0);
    await screen.unmount();

    await render(<Single items={[{ id: "long", label: long }]} />);
    await open();
    await land();
    expect(q("popup").getBoundingClientRect().width).toBeCloseTo(352, 0);
    const label = document.querySelector('[role="option"] .ow-select-panel__label') as Element;
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    const check = document.querySelector('[data-slot="combobox-item-indicator"]') as Element;
    expect(check.getBoundingClientRect().right).toBeLessThanOrEqual(
      q("popup").getBoundingClientRect().right,
    );
  });

  test("the server renders the trigger without warnings", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = renderToString(
      <>
        <Single defaultValue={DOING} />
        <Multi defaultOpen onCreate={() => {}} />
      </>,
    );
    expect(html).toContain("In progress");
    expect(html).not.toContain('role="dialog"');
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  test("idle, open or shut, it asks for no frame", { timeout: 60_000 }, async () => {
    ownFrames();
    // A browser may be slow to draw the frames opening takes, so these waits are long.
    const slow = { maxMs: 20_000 };
    await render(<Single />);
    await settle(slow);
    expect(await measureIdle(400)).toEqual({ rafCalls: 0, runningAnimations: [] });
    await userEvent.click(trigger());
    await expect.poll(() => document.activeElement, { timeout: 20_000 }).toBe(input());
    await settle(slow);
    expect(await measureIdle(400)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test.each(["light", "dark"] as const)("axe passes, %s", async (theme) => {
    document.documentElement.dataset.theme = theme;
    try {
      await render(<Multi defaultValue={[TODO, DOING, REVIEW]} onCreate={() => {}} />);
      // Button's face is a pseudo element, so axe cannot measure the trigger's contrast.
      expect((await axeReport(trigger())).violations).toEqual([]);
      await open();
      await userEvent.keyboard("In");
      for (const animation of document.getAnimations()) animation.finish();
      expect((await axeReport(q("popup"))).violations).toEqual([]);
    } finally {
      delete document.documentElement.dataset.theme;
    }
  });

  test("the stylesheet brings Button's and Combobox's", () => {
    expect(css).toContain('@import "../button/button.css"');
    expect(css).toContain('@import "../combobox/combobox.css"');
  });

  test("items built again keep their selection, by id or by value", async () => {
    const copy = () => STATUSES.map((status) => ({ ...status }));
    function App() {
      const [count, setCount] = useState(0);
      return (
        <div data-count={count}>
          <Single items={copy()} defaultValue={{ ...DOING }} />
          <SelectPanel.Root
            aria-label="Size"
            multiple
            items={[{ value: "s", label: "Small" }]}
            defaultValue={[{ value: "s", label: "Small" }]}
          />
          <button type="button" onClick={() => setCount(count + 1)}>
            Again
          </button>
        </div>
      );
    }
    const screen = await render(<App />);
    await screen.getByRole("button", { name: "Again" }).click();
    await open();
    const picked = () =>
      [...document.querySelectorAll('[role="option"][aria-selected="true"]')].map(
        (el) => el.textContent,
      );
    expect(picked()).toEqual(["In progress"]);
    await userEvent.keyboard("{Escape}");
    await closed();
    await open(all("trigger")[1] as HTMLElement);
    expect(picked()).toEqual(["Small"]);
  });

  test("a Field's label, or aria-labelledby, names the panel as it names the trigger", async () => {
    await render(
      <>
        <Field.Root>
          <Field.Label>Owner</Field.Label>
          <SelectPanel.Root items={STATUSES} />
        </Field.Root>
        <span id="heading">Stage</span>
        <SelectPanel.Root items={STATUSES} aria-labelledby="heading" />
      </>,
    );
    const screen = () => document.querySelector('[role="dialog"]') as HTMLElement;
    const named = () =>
      document.getElementById(screen().getAttribute("aria-labelledby") ?? "")?.textContent;
    await open();
    expect(named()).toBe("Owner");
    await userEvent.keyboard("{Escape}");
    await closed();
    await open(all("trigger")[1] as HTMLElement);
    expect(named()).toBe("Stage");
  });

  test("several picks are drawn as their rows are, icons and all", async () => {
    await render(
      <Multi
        defaultValue={[TODO, DOING, REVIEW]}
        renderItem={(status) => (
          <>
            <svg aria-hidden="true" data-dot={status.id} />
            {status.label}
          </>
        )}
      />,
    );
    expect(all("pick").map((pick) => pick.textContent)).toEqual(["To do", "In progress"]);
    expect(trigger().querySelectorAll("[data-dot]")).toHaveLength(2);
    expect(q("more").textContent).toBe("+1");
  });
});
