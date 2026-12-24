import { type ComponentProps, createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { type FrameClock, frameClock } from "../../../test/frame-clock.ts";
import { Gantt, type GanttChange, type GanttItem } from "./index";

const d = (month: number, date: number) => new Date(2027, month, date);

const ITEMS: GanttItem[] = [
  {
    id: "design",
    title: "Design review",
    start: d(0, 4),
    end: d(0, 8),
    group: "shop",
    progress: 0.8,
  },
  {
    id: "build",
    title: "Build",
    start: d(0, 11),
    end: d(0, 15),
    group: "shop",
    dependsOn: ["design"],
  },
  {
    id: "launch",
    title: "Launch",
    start: d(0, 19),
    end: d(0, 19),
    group: "shop",
    milestone: true,
    dependsOn: ["build"],
  },
  {
    id: "tiny",
    title: "A very long quality assurance pass",
    start: d(0, 12),
    end: d(0, 12),
    group: "app",
  },
  { id: "loose", title: "Kickoff", start: d(0, 5), end: d(0, 6) },
];
const GROUPS = [
  { id: "shop", title: "Storefront" },
  { id: "app", title: "Mobile app" },
];
const TODAY = d(0, 12);

type Props = Partial<ComponentProps<typeof Gantt.Root>> & {
  width?: number;
  scaled?: number;
  onChange?: (change: GanttChange) => void;
  /** Keeps the app's items as they are. */
  refuse?: boolean;
};

function Roadmap({
  width = 900,
  scaled,
  onChange,
  refuse,
  items: initial = ITEMS,
  ...props
}: Props) {
  const [items, setItems] = useState(initial);
  return (
    <div
      style={{
        inlineSize: width,
        transform: scaled ? `scale(${scaled})` : undefined,
        transformOrigin: "0 0",
      }}
    >
      <Gantt.Root
        groups={GROUPS}
        today={TODAY}
        aria-label="Roadmap"
        onItemChange={(change) => {
          onChange?.(change);
          if (refuse) return;
          setItems((now) =>
            now.map((item) => (item.id === change.id ? { ...item, ...change } : item)),
          );
        }}
        {...props}
        items={items}
      />
    </div>
  );
}

const slot = (name: string) => `[data-slot="${name}"]`;
const q = <T extends Element = HTMLElement>(selector: string) => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const all = <T extends Element = HTMLElement>(selector: string) => [
  ...document.querySelectorAll<T>(selector),
];
const bar = (id: string) => q<HTMLButtonElement>(`${slot("gantt-bar")}[data-id="${id}"]`);
const chart = () => q(slot("gantt-chart"));
const rect = (el: Element) => el.getBoundingClientRect();
// Intl sets thin spaces around a range's dash.
const plain = (text: string | null | undefined) => text?.replace(/\s/g, " ");
const said = () => plain(q(slot("gantt-status")).textContent);
const described = (el: Element) =>
  plain(
    document.getElementById(el.getAttribute("aria-describedby")?.split(" ")[0] ?? "")?.textContent,
  );
/** A day's width on screen, and in the chart's own px. */
const dayPx = () => rect(q(slot("gantt-probe-box"))).width / 100;

// Springs and the drag's scroll run on frames the tests draw.
let clock: FrameClock;
beforeEach(() => {
  clock = frameClock();
});
afterEach(() => clock.restore());

/** Smooth scrolls are the browser's and need its frames; with reduced motion the chart jumps. */
async function jumping() {
  await commands.setReducedMotion("reduce");
  onTestFinished(() => commands.setReducedMotion("no-preference"));
}

/** Waits for the chart to be measured, drawn, and at rest. */
async function drawn() {
  await expect.poll(() => all(`${slot("gantt-link")} path`).length).toBeGreaterThan(0);
  await clock.run();
}

type Point = { x: number; y: number };

function pointer(type: string, target: EventTarget, at: Point, pointerType = "mouse") {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: at.x,
      clientY: at.y,
      pointerId: 7,
      pointerType,
      button: 0,
    }),
  );
}

const middle = (el: Element): Point => {
  const box = rect(el);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Picks `el` up at its middle and carries it `dx` screen px; returns where the pointer is. */
function carry(el: Element, dx: number): Point {
  const from = middle(el);
  pointer("pointerdown", el, from);
  const to = { x: from.x + dx, y: from.y };
  pointer("pointermove", window, to);
  return to;
}

describe("Gantt", () => {
  test("draws a named treegrid with a row per item, grouped, and what each bar is", async () => {
    await render(<Roadmap />);
    await drawn();
    const grid = q('[role="treegrid"]');
    expect(grid.getAttribute("aria-label")).toBe("Roadmap");
    // The items without a group come first, then each group and its items.
    expect(
      all(`${slot("gantt-row")}, ${slot("gantt-group-row")}`).map((row) => row.dataset.id),
    ).toEqual(["loose", "shop", "design", "build", "launch", "app", "tiny"]);
    expect(q(`${slot("gantt-group-row")}[data-id="shop"]`).textContent).toBe("Storefront3");
    expect(bar("design").getAttribute("aria-label")).toBe("Design review");
    expect(described(bar("design"))).toBe("Jan 4 – 8, 2027, 4 of 5 days");
    expect(described(bar("build"))).toBe("Jan 11 – 15, 2027, 5 days, after Design review");
    expect(described(bar("launch"))).toBe("Jan 19, 2027, Milestone, after Build");
    // Whole days, inclusive: five days wide, less a px of room on each side.
    expect(rect(bar("design")).width).toBeCloseTo(5 * dayPx() - 2, 0);
    expect(all(`${slot("gantt-table")} tbody tr`)).toHaveLength(5);
  });

  test("draws the Toolbar and the Chart by itself; weeks and months change the columns", async () => {
    const onScaleChange = vi.fn();
    await render(<Roadmap onScaleChange={onScaleChange} />);
    await drawn();
    expect(dayPx()).toBe(32);
    const ticks = () => all(slot("gantt-tick")).map((tick) => tick.textContent);
    expect(ticks().slice(0, 3)).toEqual(["27", "28", "29"]);
    expect(all(slot("gantt-weekend")).length).toBeGreaterThan(2);
    await userEvent.click(q('[aria-pressed="false"]'));
    expect(onScaleChange).toHaveBeenCalledWith("month");
    await expect.poll(dayPx).toBe(8);
    await expect.poll(ticks).toEqual(expect.arrayContaining(["3", "10", "17"]));
    expect(all(slot("gantt-weekend"))).toHaveLength(0);
    // Pressing the pressed one keeps it.
    await userEvent.click(q('[aria-pressed="true"]'));
    expect(q(slot("gantt")).dataset.scale).toBe("month");
  });

  test("keeps the day in the middle there when the scale changes", async () => {
    // A Sunday, so the month scale's whole weeks start on the same day.
    await render(<Roadmap width={600} range={{ start: d(0, 3), end: d(11, 25) }} />);
    await drawn();
    chart().scrollLeft = 3000;
    // The browser tells of a scroll with its next frame; tell the chart now.
    chart().dispatchEvent(new Event("scroll"));
    const middleDay = () => {
      const side = q(slot("gantt-corner")).offsetWidth;
      return (chart().scrollLeft + (chart().clientWidth - side) / 2) / dayPx();
    };
    const before = middleDay();
    await userEvent.click(q('[aria-pressed="false"]'));
    await expect.poll(dayPx).toBe(8);
    await clock.run();
    expect(middleDay()).toBeCloseTo(before, 0);
  });

  test("shows today's line, and Today scrolls it into view", async () => {
    await jumping();
    await render(<Roadmap width={600} range={{ start: d(0, 1), end: d(2, 31) }} />);
    await drawn();
    const line = q(slot("gantt-now"));
    const inView = () => {
      const x = middle(line).x;
      return x > rect(q(slot("gantt-corner"))).right && x < rect(chart()).right;
    };
    expect(inView()).toBe(true);
    chart().scrollLeft = 2000;
    await expect.poll(inView).toBe(false);
    await userEvent.click(q(slot("gantt-today")));
    await expect.poll(inView).toBe(true);
  });

  test("folds a group: its rows leave, its connectors too, and the height follows", async () => {
    const onCollapsedGroupsChange = vi.fn();
    await render(<Roadmap onCollapsedGroupsChange={onCollapsedGroupsChange} />);
    await drawn();
    const tall = chart().offsetHeight;
    const toggle = q<HTMLButtonElement>(`${slot("gantt-group-row")}[data-id="shop"] button`);
    await userEvent.click(toggle);
    expect(onCollapsedGroupsChange).toHaveBeenCalledWith(["shop"]);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await clock.run();
    expect(all(slot("gantt-bar")).map((el) => el.dataset.id)).toEqual(["loose", "tiny"]);
    expect(chart().offsetHeight).toBe(tall - 3 * 40);
    expect(all(slot("gantt-link"))).toHaveLength(0);
    await userEvent.click(toggle);
    await clock.run();
    expect(chart().offsetHeight).toBe(tall);
  });

  test("puts a bar's content after it when it does not fit, and inside when it does", async () => {
    await render(<Roadmap />);
    await drawn();
    await expect.poll(() => bar("tiny").hasAttribute("data-outside")).toBe(true);
    const content = bar("tiny").querySelector(slot("gantt-bar-content")) as Element;
    expect(rect(content).left).toBeGreaterThanOrEqual(rect(bar("tiny")).right - 1);
    expect(bar("build").hasAttribute("data-outside")).toBe(false);
    expect(
      (bar("design").querySelector(slot("gantt-progress")) as HTMLElement).offsetWidth,
    ).toBeCloseTo(0.8 * bar("design").clientWidth, -1);
  });

  test("draws a connector from the end of a predecessor to the start of the item", async () => {
    await render(<Roadmap />);
    await drawn();
    const path = q<SVGPathElement>(`${slot("gantt-link")}[data-from="design"] path`);
    const origin = rect(q(slot("gantt-links")));
    const start = path.getPointAtLength(0);
    const end = path.getPointAtLength(path.getTotalLength());
    expect(start.x + origin.x).toBeCloseTo(rect(bar("design")).right, 0);
    expect(start.y + origin.y).toBeCloseTo(middle(bar("design")).y, 0);
    expect(end.x + origin.x).toBeCloseTo(rect(bar("build")).left, 0);
    expect(end.y + origin.y).toBeCloseTo(middle(bar("build")).y, 0);
    // Hover or focus lights the connector and its two bars.
    bar("design").focus();
    await expect.poll(() => path.parentElement?.hasAttribute("data-active")).toBe(true);
    expect(bar("build").hasAttribute("data-linked")).toBe(true);
    expect(bar("loose").hasAttribute("data-linked")).toBe(false);
  });

  test("moves a bar by whole days with the pointer, with a ghost and its dates", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    const day = dayPx();
    const left = rect(bar("design")).left;
    const to = carry(bar("design"), 2.3 * day);
    // Under the pointer, between days, until it is let go.
    await expect.poll(() => rect(bar("design")).left - left).toBeCloseTo(2.3 * day, 0);
    expect(plain(q(slot("gantt-tip")).textContent)).toBe("Jan 6 – 10");
    expect(rect(q(slot("gantt-ghost"))).left).toBeCloseTo(left, 0);
    expect(onChange).not.toHaveBeenCalled();
    pointer("pointerup", window, to);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      id: "design",
      start: d(0, 6),
      end: d(0, 10),
    });
    await clock.run();
    expect(rect(bar("design")).left - left).toBeCloseTo(2 * day, 0);
    expect(document.querySelector(slot("gantt-ghost"))).toBeNull();
  });

  test("resizes a bar by either edge, never under a day", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    const day = dayPx();
    const edge = (id: string, side: string) =>
      bar(id).querySelector(`[data-edge="${side}"]`) as Element;
    pointer("pointerup", window, carry(edge("design", "end"), 3 * day));
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 4), end: d(0, 11) });
    pointer("pointerup", window, carry(edge("build", "start"), 30 * day));
    expect(onChange).toHaveBeenLastCalledWith({ id: "build", start: d(0, 15), end: d(0, 15) });
  });

  test("moves a milestone", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    expect(bar("launch").querySelector("[data-edge]")).toBeNull();
    pointer("pointerup", window, carry(bar("launch"), -2 * dayPx()));
    expect(onChange).toHaveBeenLastCalledWith({ id: "launch", start: d(0, 17), end: d(0, 17) });
  });

  test("cancels a drag with Escape, keeping the key from what is around", async () => {
    const onChange = vi.fn();
    const onKey = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    window.addEventListener("keydown", onKey);
    const left = rect(bar("design")).left;
    const to = carry(bar("design"), 100);
    await expect.poll(() => document.querySelector(slot("gantt-ghost"))).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    window.removeEventListener("keydown", onKey);
    pointer("pointerup", window, to);
    expect(onChange).not.toHaveBeenCalled();
    expect(onKey).not.toHaveBeenCalled();
    await clock.run();
    expect(rect(bar("design")).left).toBeCloseTo(left, 0);
  });

  test("springs back a change the app does not apply", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} refuse />);
    await drawn();
    const left = rect(bar("design")).left;
    pointer("pointerup", window, carry(bar("design"), 3 * dayPx()));
    expect(onChange).toHaveBeenCalledTimes(1);
    await clock.run();
    expect(rect(bar("design")).left).toBeCloseTo(left, 0);
  });

  test("tells a click from a drag", async () => {
    const onItemActivate = vi.fn();
    await render(<Roadmap onItemActivate={onItemActivate} />);
    await drawn();
    await userEvent.click(bar("design"));
    expect(onItemActivate).toHaveBeenCalledExactlyOnceWith(ITEMS[0]);
    const to = carry(bar("design"), 60);
    pointer("pointerup", window, to);
    bar("design").click();
    expect(onItemActivate).toHaveBeenCalledTimes(1);
    bar("build").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onItemActivate).toHaveBeenCalledTimes(3);
  });

  test("lets a swipe scroll, and drags a finger that holds first", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    const from = middle(bar("design"));
    pointer("pointerdown", bar("design"), from, "touch");
    pointer("pointermove", window, { x: from.x + 60, y: from.y }, "touch");
    pointer("pointerup", window, { x: from.x + 60, y: from.y }, "touch");
    expect(onChange).not.toHaveBeenCalled();
    expect(document.querySelector(slot("gantt-ghost"))).toBeNull();
    pointer("pointerdown", bar("design"), from, "touch");
    await expect.poll(() => bar("design").hasAttribute("data-dragging")).toBe(true);
    const to = { x: from.x + 2 * dayPx(), y: from.y };
    pointer("pointermove", window, to, "touch");
    pointer("pointerup", window, to, "touch");
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      id: "design",
      start: d(0, 6),
      end: d(0, 10),
    });
  });

  test("scrolls the grid while a bar is held near its edge, and the bar keeps up", async () => {
    const onChange = vi.fn();
    await render(
      <Roadmap width={600} onChange={onChange} range={{ start: d(0, 1), end: d(2, 31) }} />,
    );
    await drawn();
    chart().scrollLeft = 0;
    const before = chart().scrollLeft;
    const from = middle(bar("design"));
    pointer("pointerdown", bar("design"), from);
    const to = { x: rect(chart()).right - 5, y: from.y };
    pointer("pointermove", window, to);
    // 12px a frame.
    await clock.step(12);
    expect(chart().scrollLeft).toBeGreaterThan(before + 100);
    expect(middle(bar("design")).x).toBeCloseTo(to.x, -1);
    pointer("pointerup", window, to);
    expect(onChange.mock.calls[0]?.[0].start.getTime()).toBeGreaterThan(d(0, 12).getTime());
  });

  test("keeps a drag under the pointer inside a scaled ancestor", async () => {
    const onChange = vi.fn();
    await render(<Roadmap scaled={0.8} onChange={onChange} />);
    await drawn();
    // 0.8 of a 32px day on screen, 32 in the chart's own px.
    expect(dayPx()).toBeCloseTo(25.6, 0);
    const left = rect(bar("design")).left;
    const to = carry(bar("design"), 3 * dayPx());
    await expect.poll(() => rect(bar("design")).left - left).toBeCloseTo(3 * 25.6, 0);
    pointer("pointerup", window, to);
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 7), end: d(0, 11) });
  });

  test("moves and resizes with the arrows, announcing the dates", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} />);
    await drawn();
    bar("design").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 5), end: d(0, 9) });
    expect(said()).toBe("Design review: Jan 5 – 9, 2027");
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 5), end: d(0, 8) });
    expect(document.activeElement).toBe(bar("design"));
    bar("launch").focus();
    onChange.mockClear();
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onChange).not.toHaveBeenCalled();
    expect(bar("design").getAttribute("aria-describedby")).toContain("-keys");
  });

  test("shows a bar's start and end in view with Home and End", async () => {
    await jumping();
    const long = [{ id: "long", title: "Long", start: d(0, 4), end: d(3, 4) }, ...ITEMS];
    await render(<Roadmap width={600} items={long} />);
    await drawn();
    const el = bar("long");
    el.focus({ preventScroll: true });
    const view = () => [rect(q(slot("gantt-corner"))).right, rect(chart()).right] as const;
    await userEvent.keyboard("{End}");
    await expect.poll(() => rect(el).right > view()[0] && rect(el).right < view()[1]).toBe(true);
    await userEvent.keyboard("{Home}");
    await expect.poll(() => rect(el).left > view()[0] && rect(el).left < view()[1]).toBe(true);
  });

  test("is read only without onItemChange", async () => {
    await render(
      <div style={{ inlineSize: 900 }}>
        <Gantt.Root items={ITEMS} groups={GROUPS} today={TODAY} aria-label="Roadmap" />
      </div>,
    );
    await drawn();
    expect(document.querySelector(slot("gantt-handle"))).toBeNull();
    expect(bar("design").hasAttribute("data-editable")).toBe(false);
    expect(bar("design").getAttribute("aria-describedby")).not.toContain("-keys");
    const left = rect(bar("design")).left;
    carry(bar("design"), 100);
    pointer("pointerup", window, { x: 0, y: 0 });
    expect(rect(bar("design")).left).toBe(left);
  });

  test("runs time right to left, and mirrors the drag and the keys", async () => {
    const onChange = vi.fn();
    await render(
      <div dir="rtl">
        <Roadmap onChange={onChange} />
      </div>,
    );
    await drawn();
    expect(rect(q(slot("gantt-corner"))).right).toBeCloseTo(rect(chart()).right, 0);
    expect(rect(bar("build")).right).toBeLessThan(rect(bar("design")).left);
    const path = q<SVGPathElement>(`${slot("gantt-link")}[data-from="design"] path`);
    const matrix = path.getScreenCTM() as DOMMatrix;
    const start = path.getPointAtLength(0).matrixTransform(matrix);
    expect(start.x).toBeCloseTo(rect(bar("design")).left, 0);
    pointer("pointerup", window, carry(bar("design"), -2 * dayPx()));
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 6), end: d(0, 10) });
    bar("design").focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 7), end: d(0, 11) });
  });

  test("slides bars to new dates, and takes them at once with reduced motion", async () => {
    const screen = await render(<Roadmap />);
    await drawn();
    const left = rect(bar("design")).left;
    const moved = ITEMS.map((item) =>
      item.id === "design" ? { ...item, start: d(0, 14), end: d(0, 18) } : item,
    );
    await screen.rerender(
      <div style={{ inlineSize: 900 }}>
        <Gantt.Root items={moved} groups={GROUPS} today={TODAY} aria-label="Roadmap" />
      </div>,
    );
    await clock.run();
    // Unmounted and drawn again by the new tree, or sliding: either way it lands ten days on.
    expect(rect(bar("design")).left - left).toBeCloseTo(10 * dayPx(), 0);
    await commands.setReducedMotion("reduce");
    try {
      await screen.rerender(
        <div style={{ inlineSize: 900 }}>
          <Gantt.Root items={ITEMS} groups={GROUPS} today={TODAY} aria-label="Roadmap" />
        </div>,
      );
      expect(rect(bar("design")).left).toBeCloseTo(left, 0);
    } finally {
      await commands.setReducedMotion("no-preference");
    }
  });

  test("slides through the days between", async () => {
    function App() {
      const [late, setLate] = useState(false);
      return (
        <div style={{ inlineSize: 900 }}>
          <button type="button" data-testid="later" onClick={() => setLate(true)}>
            later
          </button>
          <Gantt.Root
            items={
              late
                ? [{ ...(ITEMS[0] as GanttItem), start: d(0, 14), end: d(0, 18) }]
                : ITEMS.slice(0, 1)
            }
            today={TODAY}
            aria-label="Roadmap"
          />
        </div>
      );
    }
    await render(<App />);
    await expect.poll(dayPx).toBe(32);
    await clock.run();
    const left = rect(bar("design")).left;
    q('[data-testid="later"]').click();
    // Six frames in, it is on its way.
    await clock.step(6);
    expect(rect(bar("design")).left - left).toBeGreaterThan(1);
    expect(rect(bar("design")).left - left).toBeLessThan(319);
    await clock.run();
    expect(rect(bar("design")).left - left).toBeCloseTo(320, 0);
  });

  test("replaces parts, content, tones, and labels", async () => {
    const root = createRef<HTMLDivElement>();
    const chartRef = createRef<HTMLDivElement>();
    await render(
      <div style={{ inlineSize: 900 }}>
        <Gantt.Root
          ref={root}
          className="my-gantt"
          items={ITEMS}
          today={TODAY}
          aria-label="Roadmap"
          rowHeight={56}
          columnWidth={48}
          getLabel={(item) => item.id.toUpperCase()}
          renderRow={(item) => <em>{item.title}</em>}
          renderBar={(item) => <b>{item.id}</b>}
          getTone={() => "rgb(200, 0, 0)"}
          labels={{ today: "Hari ini", weeks: "Minggu" }}
          table={false}
        >
          <Gantt.Toolbar className="my-toolbar">
            <Gantt.TodayButton />
            <Gantt.ScaleToggle className="my-scale" />
          </Gantt.Toolbar>
          <Gantt.Chart ref={chartRef} className="my-chart" />
        </Gantt.Root>
      </div>,
    );
    await drawn();
    expect(root.current?.matches(`.my-gantt${slot("gantt")}`)).toBe(true);
    expect(chartRef.current?.matches(`.my-chart${slot("gantt-chart")}`)).toBe(true);
    expect(q(slot("gantt-toolbar")).classList.contains("my-toolbar")).toBe(true);
    expect(q(slot("gantt-scale")).classList.contains("my-scale")).toBe(true);
    expect(q(slot("gantt-today")).textContent).toBe("Hari ini");
    expect(bar("design").getAttribute("aria-label")).toBe("DESIGN");
    expect(bar("design").querySelector("b")?.textContent).toBe("design");
    expect(q(`${slot("gantt-row-header")} em`).textContent).toBe("Design review");
    expect(dayPx()).toBe(48);
    expect(q(slot("gantt-row")).offsetHeight).toBe(56);
    expect(bar("design").style.getPropertyValue("--_tone")).toBe("rgb(200, 0, 0)");
    expect(document.querySelector(slot("gantt-table"))).toBeNull();
    // No groups: a plain grid.
    expect(document.querySelector('[role="grid"]')).not.toBeNull();
  });

  test("says when there is nothing to show", async () => {
    await render(<Gantt.Root items={[]} aria-label="Roadmap" />);
    expect(q(slot("gantt-empty")).textContent).toBe("No items yet");
  });

  test("renders on the server without today, and without warnings", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = renderToString(<Gantt.Root items={ITEMS} groups={GROUPS} aria-label="Roadmap" />);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
    expect(html).toContain('data-slot="gantt-bar"');
    expect(html).not.toContain('data-slot="gantt-now"');
  });

  test("is idle at rest", async () => {
    await render(<Roadmap />);
    await drawn();
    // An observer tells of the first layout with the browser's own frame, which may come late and
    // ask for frames of its own; a loop that never ends throws in run().
    for (let quiet = false, tries = 0; !quiet; tries++) {
      expect(tries, "half a second with no frame asked for").toBeLessThan(10);
      const asked = clock.asked;
      await new Promise((resolve) => setTimeout(resolve, 500));
      quiet = clock.asked === asked;
      await clock.run();
    }
    expect(document.getAnimations().filter((one) => one.playState === "running")).toEqual([]);
  });

  test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
    await render(
      <div data-theme={theme} style={{ background: "var(--ow-bg)", color: "var(--ow-fg)" }}>
        <Roadmap />
      </div>,
    );
    await drawn();
    const report = await axeReport(document.body);
    expect(report.violations).toEqual([]);
  });
});
