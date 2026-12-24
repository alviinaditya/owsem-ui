import { createRef, type ReactElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Kanban, type KanbanColumn, type KanbanMenuItem, type KanbanRootProps } from "./index";

type Card = { id: string; title: string };
type Column = KanbanColumn<Card>;

const card = (id: string): Card => ({ id, title: `Card ${id}` });
const BOARD: Column[] = [
  { id: "todo", title: "To do", items: [card("a"), card("b"), card("c")] },
  { id: "doing", title: "Doing", items: [card("d")] },
  { id: "done", title: "Done", items: [] },
];

function moved<T extends { id: string }>(
  columns: KanbanColumn<T>[],
  { id, from, to, index }: { id: string; from: string; to: string; index: number },
): KanbanColumn<T>[] {
  const item = columns.find((c) => c.id === from)?.items.find((i) => i.id === id) as T;
  return columns.map((column) => {
    const items = column.items.filter((i) => i.id !== id);
    if (column.id === to) items.splice(index, 0, item);
    return { ...column, items };
  });
}

type Extra = Partial<KanbanRootProps<Card>> & { movable?: boolean };

function Board({
  movable,
  columns: start = BOARD,
  onMove,
  onColumnMove,
  ...props
}: Extra): ReactElement {
  const [columns, setColumns] = useState(start);
  return (
    <div style={{ inlineSize: 900 }}>
      <Kanban.Root<Card>
        columns={columns}
        aria-label="Sprint board"
        getLabel={(item) => item.title}
        renderCard={(item, { dragging, ghost }) => (
          <div data-state={dragging ? "dragging" : ghost ? "ghost" : "card"}>
            <p style={{ margin: 0 }}>{item.title}</p>
            <button type="button">Open {item.id}</button>
          </div>
        )}
        onMove={(move) => {
          setColumns((all) => moved(all, move));
          onMove?.(move);
        }}
        onColumnMove={
          movable
            ? (move) => {
                setColumns((all) => {
                  const next = [...all];
                  const [column] = next.splice(move.from, 1);
                  next.splice(move.to, 0, column as Column);
                  return next;
                });
                onColumnMove?.(move);
              }
            : undefined
        }
        {...props}
      />
    </div>
  );
}

const q = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const slot = (name: string) => `[data-slot="${name}"]`;
const column = (id: string) => q(`${slot("kanban-column")}[data-id="${id}"]`);
const cardEl = (id: string) =>
  q(`${slot("kanban-list")} > ${slot("kanban-card")}[data-id="${id}"]`);
const lifted = () => document.querySelector<HTMLElement>(`${slot("kanban-card")}[data-dragging]`);
const ids = (col: string) =>
  [
    ...column(col).querySelectorAll<HTMLElement>(`${slot("kanban-list")} > ${slot("kanban-card")}`),
  ].map((el) => el.dataset.id);
const said = () => q(slot("kanban-live")).textContent?.replace("\u200b", "");
const macro = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Takes over rAF: frames run only when stepped, 1/60 s apart. */
function frames() {
  let now = 1000;
  let next = 0;
  let queue: [number, FrameRequestCallback][] = [];
  const request = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    queue.push([++next, cb]);
    return next;
  });
  const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation((handle) => {
    queue = queue.filter(([id]) => id !== handle);
  });
  const restore = () => {
    request.mockRestore();
    cancel.mockRestore();
  };
  onTestFinished(restore);
  return {
    restore,
    async step(n = 1, each?: () => void) {
      for (let i = 0; i < n; i++) {
        now += 1000 / 60;
        const run = queue;
        queue = [];
        for (const [, cb] of run) cb(now);
        await macro();
        each?.();
      }
    },
  };
}

type Kind = "mouse" | "touch";
const at = (x: number, y: number, pointerType: Kind = "mouse"): PointerEventInit => ({
  clientX: x,
  clientY: y,
  pointerType,
  button: 0,
  pointerId: 1,
  bubbles: true,
  cancelable: true,
});
const down = (el: Element, x: number, y: number, kind?: Kind) =>
  el.dispatchEvent(new PointerEvent("pointerdown", at(x, y, kind)));
const move = (x: number, y: number, kind?: Kind) =>
  window.dispatchEvent(new PointerEvent("pointermove", at(x, y, kind)));
const up = (x: number, y: number, kind?: Kind) =>
  window.dispatchEvent(new PointerEvent("pointerup", at(x, y, kind)));
const grab = (id: string) => {
  const r = cardEl(id).getBoundingClientRect();
  return { x: r.left + 40, y: r.top + 16 };
};
const middle = (el: Element) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

describe("Kanban", () => {
  test("draws columns, cards, counts, and an empty slot, with data-slots, className, and ref", async () => {
    const ref = createRef<HTMLDivElement>();
    await render(<Board className="extra" ref={ref} />);
    const root = q(slot("kanban"));
    expect(ref.current).toBe(root);
    expect(root.className).toContain("extra");
    expect(root.classList.contains("ow-kanban")).toBe(true);
    expect(q('[role="region"]').getAttribute("aria-label")).toBe("Sprint board");
    expect(all(slot("kanban-column")).map((c) => c.getAttribute("aria-label"))).toEqual([
      "To do",
      "Doing",
      "Done",
    ]);
    expect(all(slot("kanban-count")).map((c) => c.textContent)).toEqual(["3", "1", "0"]);
    expect(q(slot("kanban-empty")).textContent).toBe("Drop cards here");
    const first = cardEl("a");
    expect(first.tabIndex).toBe(0);
    expect(first.getAttribute("aria-roledescription")).toBe("movable card");
    expect(
      document.getElementById(first.getAttribute("aria-describedby") as string)?.textContent,
    ).toContain("Press Space or Enter");
    // Nothing arrives with an animation on the first mount.
    expect(document.getAnimations()).toHaveLength(0);
  });

  test("renders on the server without warnings", () => {
    const warn = vi.spyOn(console, "error");
    onTestFinished(() => warn.mockRestore());
    const html = renderToString(<Board />);
    expect(html).toContain("Card a");
    expect(warn).not.toHaveBeenCalled();
  });

  test("labels replace the built-in words", async () => {
    await render(<Board labels={{ empty: "Taruh di sini", collapse: (c) => `Tutup ${c}` }} />);
    expect(q(slot("kanban-empty")).textContent).toBe("Taruh di sini");
    expect(q(slot("kanban-collapse")).getAttribute("aria-label")).toBe("Tutup To do");
  });

  test("has no serious axe violations in light and dark", async () => {
    for (const theme of ["light", "dark"] as const) {
      const screen = await render(<Board movable defaultCollapsed={["done"]} />);
      document.documentElement.dataset.theme = theme;
      document.body.style.background = "var(--ow-bg)";
      onTestFinished(() => {
        delete document.documentElement.dataset.theme;
        document.body.style.background = "";
      });
      expect((await axeReport(q(slot("kanban")))).violations).toEqual([]);
      await screen.unmount();
    }
  });
});

describe("keyboard", () => {
  test("picks a card up, moves it, and drops it, saying each step", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    cardEl("a").focus();
    await userEvent.keyboard(" ");
    expect(said()).toBe("Picked up Card a. To do, position 1 of 3.");
    await expect.poll(() => document.activeElement).toBe(lifted());
    await userEvent.keyboard("{ArrowDown}");
    expect(said()).toBe("Card a: To do, position 2 of 3.");
    await userEvent.keyboard("{ArrowRight}");
    expect(said()).toBe("Card a: Doing, position 2 of 2.");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(lifted());
    await userEvent.keyboard(" ");
    await clock.step(200);
    expect(onMove).toHaveBeenCalledWith({ id: "a", from: "todo", to: "doing", index: 1 });
    expect(said()).toBe("Dropped Card a in Doing, position 2 of 2.");
    await expect.poll(() => document.activeElement).toBe(cardEl("a"));
    expect(ids("doing")).toEqual(["d", "a"]);
    expect(lifted()).toBeNull();
  });

  test("Escape puts it back", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    cardEl("b").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{Escape}");
    await clock.step(200);
    await expect.poll(lifted).toBeNull();
    expect(said()).toBe("Card b is back where it was.");
    expect(onMove).not.toHaveBeenCalled();
    expect(ids("todo")).toEqual(["a", "b", "c"]);
    await expect.poll(() => document.activeElement).toBe(cardEl("b"));
  });

  test("opens a collapsed column on the way", async () => {
    const onCollapsedChange = vi.fn();
    await render(<Board defaultCollapsed={["doing"]} onCollapsedChange={onCollapsedChange} />);
    const clock = frames();
    cardEl("a").focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    expect(onCollapsedChange).toHaveBeenLastCalledWith([]);
    expect(column("doing").dataset.collapsed).toBeUndefined();
    await userEvent.keyboard(" ");
    await clock.step(200);
    await expect.poll(() => ids("doing")).toEqual(["a", "d"]);
  });

  test("arrows follow what is seen right to left", async () => {
    await render(
      <div dir="rtl">
        <Board />
      </div>,
    );
    cardEl("d").focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    expect(said()).toContain("To do");
    await userEvent.keyboard("{Escape}");
  });
});

describe("pointer", () => {
  test("a mouse drags after 4px, stretches, tears past 76px, and drops where the gap is", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("a");
    const full = cardEl("a").offsetHeight + 8;
    down(cardEl("a"), from.x, from.y);
    move(from.x + 3, from.y);
    expect(lifted()).toBeNull();
    move(from.x + 30, from.y);
    await clock.step(8);
    const drag = lifted() as HTMLElement;
    expect(drag).not.toBeNull();
    expect(q(slot("kanban")).dataset.dragging).toBe("card");
    // Until it tears it follows at 0.55 of the pull, with no ghost.
    expect(document.querySelector(slot("kanban-ghost"))).toBeNull();
    expect(all(slot("kanban-goo"))).toHaveLength(2);
    await clock.step(30);
    expect(drag.getBoundingClientRect().left - (from.x - 40)).toBeCloseTo(30 * 0.55, 0);
    const target = middle(column("doing"));
    move(target.x, target.y);
    await clock.step(3);
    expect(q(slot("kanban-ghost")).closest(slot("kanban-column"))).not.toBeNull();
    // Gaps always add up to one card, so no column changes height by more than the card.
    await clock.step(20, () => {
      const open = all(slot("kanban-gap")).reduce(
        (sum, el) => sum + el.getBoundingClientRect().height,
        0,
      );
      expect(Math.abs(open - full)).toBeLessThan(0.6);
    });
    up(target.x, target.y);
    await clock.step(150);
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.[0]).toMatchObject({ id: "a", from: "todo", to: "doing" });
    expect(lifted()).toBeNull();
    expect(document.querySelector(slot("kanban-goo"))).toBeNull();
    expect(q(slot("kanban")).dataset.dragging).toBeUndefined();
    expect(document.documentElement.style.userSelect).toBe("");
  });

  test("let go before the next frame, it still drops where it was let go", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 90, from.y);
    await clock.step(8);
    const target = middle(column("doing"));
    move(target.x, target.y);
    up(target.x, target.y);
    await clock.step(200);
    expect(onMove).toHaveBeenCalledWith(expect.objectContaining({ id: "a", to: "doing" }));
  });

  // A card that reaches its place going sideways could circle it for ever.
  test("released at any moment of a move, it lands", async () => {
    for (const frames_ of [1, 2, 4, 6, 9, 14]) {
      const onMove = vi.fn();
      const screen = await render(<Board onMove={onMove} />);
      const clock = frames();
      const from = grab("a");
      down(cardEl("a"), from.x, from.y);
      move(from.x + 30, from.y + 120);
      await clock.step(20);
      const target = middle(column("done"));
      move(target.x, target.y + 40);
      await clock.step(frames_);
      up(target.x, target.y + 40);
      await clock.step(150);
      expect(onMove, `released after ${frames_} frames`).toHaveBeenCalled();
      clock.restore();
      await screen.unmount();
    }
  });

  test("let go before it tears, it snaps back", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("b");
    down(cardEl("b"), from.x, from.y);
    move(from.x + 40, from.y);
    await clock.step(20);
    up(from.x + 40, from.y);
    await clock.step(120);
    expect(lifted()).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    expect(ids("todo")).toEqual(["a", "b", "c"]);
    expect(cardEl("b").getBoundingClientRect().height).toBeGreaterThan(20);
  });

  test("Escape during a drag puts it back", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    const to = middle(column("doing"));
    move(to.x, to.y);
    await clock.step(20);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    await clock.step(150);
    expect(lifted()).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test("buttons and links inside a card do not drag it", async () => {
    await render(<Board />);
    const from = grab("a");
    down(cardEl("a").querySelector("button") as Element, from.x, from.y);
    move(from.x + 50, from.y);
    expect(lifted()).toBeNull();
    up(from.x + 50, from.y);
  });

  test("touch drags after a hold; moving first leaves it to the page", async () => {
    await render(<Board />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y, "touch");
    move(from.x + 20, from.y, "touch");
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(lifted()).toBeNull();
    up(from.x + 20, from.y, "touch");

    down(cardEl("a"), from.x, from.y, "touch");
    expect(lifted()).toBeNull();
    await expect.poll(lifted).not.toBeNull();
    up(from.x, from.y, "touch");
    await clock.step(200);
    await expect.poll(lifted).toBeNull();
  });

  test("held over a collapsed column, it opens after 650ms", async () => {
    await render(<Board defaultCollapsed={["doing"]} />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 20, from.y);
    await clock.step(2);
    const to = middle(column("doing"));
    move(to.x, from.y + 100);
    await clock.step(2);
    move(to.x, to.y);
    await clock.step(20);
    expect(column("doing").dataset.armed).toBe("true");
    expect(column("doing").dataset.collapsed).toBe("true");
    await clock.step(25);
    expect(column("doing").dataset.collapsed).toBeUndefined();
    up(to.x, to.y);
    await clock.step(150);
    expect(ids("doing")).toContain("a");
  });

  test("a card removed while carried ends the drag", async () => {
    const onMove = vi.fn();
    const screen = await render(
      <Kanban.Root columns={BOARD} renderCard={(c) => c.title} onMove={onMove} />,
    );
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 30, from.y);
    await expect.poll(lifted).not.toBeNull();
    await screen.rerender(
      <Kanban.Root
        columns={[{ id: "todo", title: "To do", items: [] as Card[] }]}
        renderCard={(c) => c.title}
        onMove={onMove}
      />,
    );
    await clock.step(200);
    await expect.poll(lifted).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  test("nothing runs at rest after a drop", async () => {
    await render(<Board movable />);
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    const to = middle(column("doing"));
    move(to.x, to.y);
    await expect.poll(lifted).not.toBeNull();
    up(to.x, to.y);
    await expect.poll(lifted, { timeout: 5000 }).toBeNull();
    await settle({ maxMs: 4000 });
    expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("with reduced motion it follows the pointer with no goo, and lands at once", async () => {
    await commands.setReducedMotion("reduce");
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 30, from.y + 10);
    await clock.step(3);
    expect(document.querySelector(slot("kanban-goo"))).toBeNull();
    const rect = (lifted() as HTMLElement).getBoundingClientRect();
    expect(rect.left).toBeCloseTo(from.x - 40 + 30, 0);
    const to = middle(column("doing"));
    move(to.x, to.y);
    await clock.step(3);
    up(to.x, to.y);
    await clock.step(2);
    expect(lifted()).toBeNull();
    expect(onMove).toHaveBeenCalled();
  });
});

describe("columns", () => {
  test("collapse from the header, and expand from the strip, keeping focus", async () => {
    const onCollapsedChange = vi.fn();
    await render(<Board onCollapsedChange={onCollapsedChange} />);
    await userEvent.click(q(slot("kanban-collapse")));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(["todo"]);
    const strip = q(slot("kanban-strip"));
    expect(strip.getAttribute("aria-label")).toBe("Expand To do, 3 cards");
    await expect.poll(() => document.activeElement).toBe(strip);
    expect(said()).toBe("To do collapsed.");
    await expect.poll(() => column("todo").getBoundingClientRect().width).toBe(48);
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(q(slot("kanban-collapse")));
    expect(said()).toBe("To do expanded.");
  });

  test("collapsed can be controlled", async () => {
    await render(<Board collapsed={["done"]} />);
    await userEvent.click(q(slot("kanban-strip")));
    expect(column("done").dataset.collapsed).toBe("true");
  });

  const sort = vi.fn();
  const menu = (): KanbanMenuItem[] => [
    { id: "p", label: "Priority", section: "Sort", checked: true, onSelect: sort },
    { id: "d", label: "Due", section: "Sort", checked: false, onSelect: sort },
  ];
  const items = () => all('[role="menuitem"], [role="menuitemradio"]').map((el) => el.textContent);

  test("the menu lists collapse, the moves, then the app's choices in their section", async () => {
    await render(<Board movable columnMenu={menu} />);
    const trigger = q(`${slot("kanban-menu-trigger")}`);
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .poll(items)
      .toEqual(["Collapse column", "Move left", "Move right", "Priority", "Due"]);
    expect(q('[role="group"]').getAttribute("aria-labelledby")).not.toBeNull();
    expect(all('[role="menuitemradio"]').map((el) => el.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
    ]);
    await expect.poll(() => document.activeElement?.textContent).toBe("Collapse column");
    expect(q('[role="menuitem"][data-disabled]').textContent).toBe("Move left");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
    await expect.poll(() => document.activeElement).toBe(trigger);
  });

  test("without onColumnMove, there are no moves, and an entry runs", async () => {
    await render(<Board columnMenu={menu} />);
    await userEvent.click(q(slot("kanban-menu-trigger")));
    await expect.poll(items).toEqual(["Collapse column", "Priority", "Due"]);
    await userEvent.click(all('[role="menuitemradio"]')[1] as HTMLElement);
    expect(sort).toHaveBeenCalled();
    await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
  });

  test("Collapse column in the menu moves focus to the strip", async () => {
    await render(<Board />);
    await userEvent.click(q(slot("kanban-menu-trigger")));
    await expect.poll(items).toContain("Collapse column");
    await userEvent.click(q('[role="menuitem"]'));
    await expect.poll(() => document.activeElement?.getAttribute("data-slot")).toBe("kanban-strip");
  });

  test("the menu's moves move the column", async () => {
    const onColumnMove = vi.fn();
    await render(<Board movable onColumnMove={onColumnMove} />);
    await userEvent.click(q(slot("kanban-menu-trigger")));
    await expect.poll(items).toContain("Move right");
    await userEvent.click(all('[role="menuitem"]')[2] as HTMLElement);
    expect(onColumnMove).toHaveBeenCalledWith({ id: "todo", from: 0, to: 1 });
    expect(said()).toBe("To do moved to position 2 of 3.");
  });

  test("dragging a header moves the column, past its neighbour's middle", async () => {
    const onColumnMove = vi.fn();
    await render(<Board movable onColumnMove={onColumnMove} />);
    const clock = frames();
    const head = column("todo").querySelector(slot("kanban-header")) as Element;
    const r = head.getBoundingClientRect();
    const start = { x: r.left + 30, y: r.top + 10 };
    down(head, start.x, start.y);
    move(start.x + 6, start.y);
    await clock.step(2);
    expect(q(slot("kanban")).dataset.dragging).toBe("column");
    expect(column("todo").dataset.lifted).toBe("true");
    move(start.x + 320, start.y + 30);
    await clock.step(30);
    expect(all(slot("kanban-column")).map((c) => c.dataset.id)).toEqual(["doing", "todo", "done"]);
    expect(q(slot("kanban-placeholder")).style.visibility).toBe("visible");
    up(start.x + 320, start.y + 30);
    await clock.step(180);
    expect(onColumnMove).toHaveBeenCalledWith({ id: "todo", from: 0, to: 1 });
    expect(column("todo").style.transform).toBe("");
    expect(column("todo").dataset.lifted).toBeUndefined();
  });

  test("Escape puts a dragged column back", async () => {
    const onColumnMove = vi.fn();
    await render(<Board movable onColumnMove={onColumnMove} />);
    const clock = frames();
    const head = column("todo").querySelector(slot("kanban-header")) as Element;
    const r = head.getBoundingClientRect();
    down(head, r.left + 30, r.top + 10);
    move(r.left + 40, r.top + 10);
    move(r.left + 360, r.top + 10);
    await clock.step(30);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", cancelable: true }));
    await clock.step(200);
    expect(onColumnMove).not.toHaveBeenCalled();
    expect(all(slot("kanban-column")).map((c) => c.dataset.id)).toEqual(["todo", "doing", "done"]);
  });
});
