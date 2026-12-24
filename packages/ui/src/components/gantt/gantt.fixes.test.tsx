import { type ComponentProps, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Gantt, type GanttChange, type GanttItem } from "./index";

const d = (month: number, date: number) => new Date(2027, month, date);
const ITEMS: GanttItem[] = [
  { id: "design", title: "Design", start: d(0, 4), end: d(0, 8), group: "shop" },
  {
    id: "build",
    title: "Build",
    start: d(0, 11),
    end: d(0, 15),
    group: "shop",
    dependsOn: ["design"],
  },
  {
    id: "test",
    title: "Test",
    start: d(0, 19),
    end: d(0, 21),
    group: "shop",
    dependsOn: ["build"],
  },
  { id: "loose", title: "Kickoff", start: d(0, 12), end: d(0, 13) },
];
const GROUPS = [{ id: "shop", title: "Storefront" }];
const TODAY = d(0, 12);
// The spaces Intl writes that differ between one ICU and another.
const ODD_SPACES = /[\u00a0\u2009\u202f]/;

type Props = Partial<ComponentProps<typeof Gantt.Root>> & {
  width?: number;
  onChange?: (change: GanttChange) => void;
};

function Roadmap({ width = 900, onChange, items: initial = ITEMS, ...props }: Props) {
  const [items, setItems] = useState(initial);
  return (
    <div style={{ inlineSize: width }}>
      <Gantt.Root
        groups={GROUPS}
        today={TODAY}
        aria-label="Roadmap"
        onItemChange={(change) => {
          onChange?.(change);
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
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const bar = (id: string) => q<HTMLButtonElement>(`${slot("gantt-bar")}[data-id="${id}"]`);
const chart = () => q(slot("gantt-chart"));
const rect = (el: Element) => el.getBoundingClientRect();
const dayPx = () => rect(q(slot("gantt-probe-box"))).width / 100;
const frames = async (count = 3) => {
  for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
};
async function drawn() {
  await expect.poll(dayPx).toBeGreaterThan(0);
  await expect.poll(() => all(slot("gantt-link")).length).toBeGreaterThan(0);
  await frames();
}

type Point = { x: number; y: number };
const middle = (el: Element): Point => {
  const box = rect(el);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
function pointer(type: string, target: EventTarget, at: Point) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: at.x,
      clientY: at.y,
      pointerId: 7,
      pointerType: "mouse",
      button: 0,
    }),
  );
}
function carry(el: Element, dx: number): Point {
  const from = middle(el);
  pointer("pointerdown", el, from);
  const to = { x: from.x + dx, y: from.y };
  pointer("pointermove", window, to);
  return to;
}
/** Moves the real mouse. */
const moveTo = (at: Point) => {
  const root = q(slot("gantt"));
  const box = rect(root);
  return userEvent.hover(root, { position: { x: at.x - box.x, y: at.y - box.y } });
};

describe("Gantt text", () => {
  test("writes plain spaces, whatever Intl puts around a dash", async () => {
    // As an ICU that sets its ranges with thin spaces does; this browser's may not.
    const format = Intl.DateTimeFormat.prototype.formatRange;
    const spy = vi.spyOn(Intl.DateTimeFormat.prototype, "formatRange").mockImplementation(function (
      this: Intl.DateTimeFormat,
      from,
      to,
    ) {
      return format.call(this, from, to).replaceAll(" ", "\u2009").replace("–", "\u202f–\u00a0");
    });
    onTestFinished(() => spy.mockRestore());
    await render(<Roadmap />);
    await drawn();
    const to = carry(bar("design"), 3 * dayPx());
    await expect.poll(() => document.querySelector(slot("gantt-tip"))).not.toBeNull();
    expect(q(slot("gantt-tip")).textContent).not.toMatch(ODD_SPACES);
    pointer("pointerup", window, to);
    bar("design").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(q(slot("gantt-status")).textContent).toContain("Jan 8");
    expect(q(slot("gantt")).textContent).not.toMatch(ODD_SPACES);
    const html = renderToString(<Gantt.Root items={ITEMS} groups={GROUPS} aria-label="Roadmap" />);
    expect(html).toContain("Jan 4");
    expect(html).not.toMatch(ODD_SPACES);
  });
});

describe("Gantt layout", () => {
  test.each(["ltr", "rtl"])("keeps a label past the rows' column, %s", async (dir) => {
    const items = [{ id: "long", title: "A long task", start: d(0, 4), end: d(1, 20) }, ...ITEMS];
    await render(
      <div dir={dir}>
        <Roadmap width={600} items={items} range={{ start: d(0, 1), end: d(2, 31) }} />
      </div>,
    );
    await drawn();
    const sign = dir === "rtl" ? -1 : 1;
    chart().scrollLeft = sign * 700;
    const column = () => rect(q(slot("gantt-corner")));
    const label = () => rect(bar("long").querySelector(slot("gantt-bar-content")) as Element);
    const start = () => (dir === "rtl" ? rect(bar("long")).right : rect(bar("long")).left);
    // The bar's start is under the column.
    await expect
      .poll(() => sign * (start() - (dir === "rtl" ? column().left : column().right)))
      .toBeLessThan(-100);
    if (dir === "rtl") expect(label().right).toBeLessThanOrEqual(column().left + 1);
    else expect(label().left).toBeGreaterThanOrEqual(column().right - 1);
  });

  test("has a width of its own in a flex row", async () => {
    await render(
      <div style={{ display: "flex", inlineSize: 900 }}>
        <Gantt.Root items={ITEMS} today={TODAY} aria-label="Roadmap" />
      </div>,
    );
    await expect.poll(() => q(slot("gantt")).offsetWidth).toBeGreaterThan(500);
  });

  test("sets the column of each scale apart, and the rows' column", async () => {
    await render(
      <Roadmap width={500} columnWidth={{ week: 48, month: 70 }} rowHeaderWidth={100} />,
    );
    await drawn();
    expect(dayPx()).toBe(48);
    expect(q(slot("gantt-corner")).offsetWidth).toBe(100);
    await userEvent.click(q('[aria-pressed="false"]'));
    await expect.poll(dayPx).toBe(10);
  });

  test("names the parts it adds", async () => {
    await render(<Roadmap />);
    await drawn();
    for (const name of ["row-label", "group-title", "chevron", "link-line", "link-arrow"]) {
      expect(q(slot(`gantt-${name}`)).classList.contains(`ow-gantt__${name}`), name).toBe(true);
    }
  });

  test("keeps a connector on its bar while its group folds", async () => {
    await render(<Roadmap />);
    await drawn();
    const queued: FrameRequestCallback[] = [];
    const spy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((callback) => queued.push(callback));
    let now = performance.now();
    try {
      q(`${slot("gantt-group-toggle")}`).click();
      for (let i = 0; i < 5; i++) {
        await expect.poll(() => queued.length).toBeGreaterThan(0);
        now += 16;
        for (const callback of queued.splice(0)) callback(now);
      }
      await expect.poll(() => document.querySelector("[data-folding]")).not.toBeNull();
      await new Promise((resolve) => setTimeout(resolve, 50));
      // The second row of the group, partway shut.
      const path = q<SVGPathElement>(`${slot("gantt-link")}[data-from="build"] path`);
      const top = rect(q(slot("gantt-links"))).top;
      expect(path.getPointAtLength(0).y + top).toBeCloseTo(middle(bar("build")).y, 0);
    } finally {
      spy.mockRestore();
      for (const callback of queued.splice(0)) requestAnimationFrame(callback);
    }
  });
});

describe("Gantt dragging", () => {
  test("moves a bar that sticks out of the range without a jump", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} range={{ start: d(0, 6), end: d(0, 31) }} />);
    await drawn();
    pointer("pointerup", window, carry(bar("design"), dayPx()));
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 5), end: d(0, 9) });
  });

  test("does not click the bar released after Escape", async () => {
    const onItemActivate = vi.fn();
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} onItemActivate={onItemActivate} />);
    await drawn();
    const from = middle(bar("design"));
    await moveTo(from);
    await commands.mouse("down");
    try {
      await moveTo({ x: from.x + 60, y: from.y });
      await expect.poll(() => bar("design").hasAttribute("data-dragging")).toBe(true);
      await userEvent.keyboard("{Escape}");
      await expect.poll(() => middle(bar("design")).x).toBeCloseTo(from.x, 0);
      await moveTo(from);
      await new Promise((resolve) => setTimeout(resolve, 50));
    } finally {
      await commands.mouse("up");
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(onItemActivate).not.toHaveBeenCalled();
    // The next click is a click again.
    await userEvent.click(bar("design"));
    expect(onItemActivate).toHaveBeenCalledTimes(1);
  });

  test("never scrolls the rows while a bar is carried", async () => {
    await render(
      <Roadmap width={600} style={{ blockSize: 200 }} range={{ start: d(0, 1), end: d(2, 31) }} />,
    );
    await drawn();
    // The bar well inside the days, so the edge is somewhere to carry it to.
    chart().scrollLeft = 100;
    chart().scrollTop = 0;
    const from = middle(bar("loose"));
    pointer("pointerdown", bar("loose"), from);
    const box = rect(chart());
    const to = { x: box.right - 5, y: box.bottom - 5 };
    pointer("pointermove", window, to);
    await expect.poll(() => chart().scrollLeft).toBeGreaterThan(200);
    expect(chart().scrollTop).toBe(0);
    pointer("pointercancel", window, to);
  });

  test("does not scroll away from a bar picked up beside an edge", async () => {
    await render(<Roadmap width={600} range={{ start: d(0, 1), end: d(2, 31) }} />);
    await drawn();
    // The bar's middle just past the rows' column.
    const column = rect(q(slot("gantt-corner"))).right;
    chart().scrollLeft += middle(bar("design")).x - column - 12;
    await frames();
    const before = chart().scrollLeft;
    // A nudge away from that edge.
    const to = carry(bar("design"), 6);
    await frames(8);
    expect(chart().scrollLeft).toBe(before);
    // Carried on towards it, the days scroll.
    pointer("pointermove", window, { x: column + 4, y: to.y });
    await expect.poll(() => chart().scrollLeft).toBeLessThan(before);
    pointer("pointercancel", window, to);
  });

  test("is not ended by the native drag of an image in the bar", async () => {
    const onChange = vi.fn();
    const src = `data:image/svg+xml,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16"><rect width="24" height="16"/></svg>',
    )}`;
    await render(
      <Roadmap onChange={onChange} renderBar={() => <img src={src} alt="" width={24} />} />,
    );
    await drawn();
    const from = middle(bar("design").querySelector("img") as Element);
    const day = dayPx();
    await moveTo(from);
    await commands.mouse("down");
    try {
      await moveTo({ x: from.x + day, y: from.y });
      await moveTo({ x: from.x + 2 * day, y: from.y });
    } finally {
      await commands.mouse("up");
    }
    await expect.poll(() => onChange.mock.calls.length).toBe(1);
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 6), end: d(0, 10) });
  });

  test("lets go when the scale changes under the pointer", async () => {
    const onChange = vi.fn();
    const screen = await render(<Roadmap onChange={onChange} scale="week" />);
    await drawn();
    const to = carry(bar("design"), 2 * dayPx());
    await expect.poll(() => bar("design").hasAttribute("data-dragging")).toBe(true);
    await screen.rerender(<Roadmap onChange={onChange} scale="month" />);
    await expect.poll(() => bar("design").hasAttribute("data-dragging")).toBe(false);
    pointer("pointerup", window, to);
    expect(onChange).not.toHaveBeenCalled();
  });

  test("reads the direction at the press and at the key", async () => {
    const onChange = vi.fn();
    await render(
      <div data-testid="side">
        <Roadmap onChange={onChange} />
      </div>,
    );
    await drawn();
    // Nothing changes size, so nothing is measured again.
    q('[data-testid="side"]').dir = "rtl";
    await frames();
    pointer("pointerup", window, carry(bar("design"), -2 * dayPx()));
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 6), end: d(0, 10) });
    bar("design").focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onChange).toHaveBeenLastCalledWith({ id: "design", start: d(0, 7), end: d(0, 11) });
  });

  test("keeps the arrows inside the range", async () => {
    const onChange = vi.fn();
    await render(<Roadmap onChange={onChange} range={{ start: d(0, 4), end: d(0, 9) }} />);
    await expect.poll(dayPx).toBe(32);
    bar("design").focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      id: "design",
      start: d(0, 5),
      end: d(0, 9),
    });
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test("draws again only what the pointer moves", async () => {
    const renderBar = vi.fn((item: GanttItem) => item.id);
    await render(<Roadmap renderBar={renderBar} />);
    await drawn();
    const to = carry(bar("design"), 40);
    await frames();
    renderBar.mockClear();
    const range = vi.spyOn(Intl.DateTimeFormat.prototype, "formatRange");
    const box = vi.spyOn(chart(), "getBoundingClientRect");
    try {
      for (let i = 1; i <= 5; i++) {
        pointer("pointermove", window, { x: to.x + 9 * i, y: to.y });
        await frames(2);
      }
      expect([...new Set(renderBar.mock.calls.map(([item]) => item.id))]).toEqual(["design"]);
      // The carried bar's dates, and no one else's.
      expect(range.mock.calls.length).toBeLessThanOrEqual(5);
      expect(box).not.toHaveBeenCalled();
    } finally {
      range.mockRestore();
      box.mockRestore();
      pointer("pointercancel", window, to);
    }
  });

  test("shows the resize cursor on an edge, and the grabbing one on the bar", async () => {
    await render(<Roadmap />);
    await drawn();
    for (const [target, cursor] of [
      [() => bar("design").querySelector('[data-edge="end"]') as Element, "ew-resize"],
      [() => bar("design"), "grabbing"],
    ] as const) {
      const to = carry(target(), 40);
      await expect.poll(() => getComputedStyle(bar("design")).cursor).toBe(cursor);
      pointer("pointercancel", window, to);
      await expect.poll(() => getComputedStyle(bar("design")).cursor).toBe("grab");
    }
  });
});

describe("Gantt data", () => {
  test("takes an item without an end as one day", async () => {
    const onChange = vi.fn();
    const items: GanttItem[] = [
      { id: "goal", title: "Goal", start: d(0, 19), milestone: true },
      { id: "call", title: "Call", start: d(0, 5), dependsOn: ["goal"] },
    ];
    await render(<Roadmap items={items} onChange={onChange} />);
    await drawn();
    expect(rect(bar("call")).width).toBeCloseTo(dayPx() - 2, 0);
    pointer("pointerup", window, carry(bar("goal"), dayPx()));
    expect(onChange).toHaveBeenLastCalledWith({ id: "goal", start: d(0, 20), end: d(0, 20) });
  });

  test("describes a bar whatever its id, and each thing it waits for once", async () => {
    const items: GanttItem[] = [
      { id: "first step", title: "First", start: d(0, 4) },
      {
        id: 'the "second"',
        title: "Second",
        start: d(0, 8),
        dependsOn: ["first step", "first step", 'the "second"', "nowhere"],
      },
    ];
    await render(<Roadmap items={items} />);
    await drawn();
    const [first] = (bar('the \\"second\\"').getAttribute("aria-describedby") ?? "").split(" ");
    const description = document.getElementById(first ?? "");
    expect(description?.textContent).toBe("Jan 8, 2027, 1 day, after First");
    expect(all(slot("gantt-link"))).toHaveLength(1);
    // Read through the bar, not met again on the way down the page.
    expect(description?.hidden).toBe(true);
    expect(q(slot("gantt-keys")).hidden).toBe(true);
  });
});
