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
    let wall = 5000;
    const time = vi.spyOn(performance, "now").mockImplementation(() => wall);
    onTestFinished(() => time.mockRestore());
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 20, from.y);
    await clock.step(2);
    const to = middle(column("doing"));
    move(to.x, from.y + 100);
    await clock.step(2);
    move(to.x, to.y);
    await clock.step(3);
    expect(column("doing").dataset.armed).toBe("true");
    expect(column("doing").dataset.collapsed).toBe("true");
    wall += 700;
    await clock.step(3);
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

/** A board driven from outside, for data that changes under a drag. */
const app = (columns: Column[], props: Partial<KanbanRootProps<Card>> = {}) => (
  <div style={{ inlineSize: 900 }}>
    <Kanban.Root<Card>
      columns={columns}
      getLabel={(item) => item.title}
      renderCard={(item) => <p style={{ margin: 0 }}>{item.title}</p>}
      onMove={() => {}}
      {...props}
    />
  </div>
);
const without = (col: string) => BOARD.filter((column) => column.id !== col);

describe("data that changes under a drag", () => {
  const carry = async (id: string, ...keys: string[]) => {
    cardEl(id).focus();
    await userEvent.keyboard(" ");
    await expect.poll(() => document.activeElement).toBe(lifted());
    for (const key of keys) await userEvent.keyboard(key);
  };

  test("the keys cannot carry a card into a column the app keeps closed", async () => {
    const onMove = vi.fn();
    await render(<Board collapsed={["done"]} onMove={onMove} />);
    const clock = frames();
    await carry("d", "{ArrowRight}");
    await clock.step(3);
    expect(said()).toBe("Card d: Doing, position 1 of 1.");
    await userEvent.keyboard(" ");
    await clock.step(200);
    expect(lifted()).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    expect(ids("doing")).toEqual(["d"]);
  });

  test("the keys pass a closed column in the middle on the second try", async () => {
    await render(<Board collapsed={["doing"]} />);
    const clock = frames();
    await carry("a", "{ArrowRight}");
    await clock.step(3);
    await userEvent.keyboard("{ArrowRight}");
    await clock.step(3);
    expect(said()).toContain("Done");
    await userEvent.keyboard("{Escape}");
    await clock.step(200);
    expect(lifted()).toBeNull();
  });

  for (const gone of ["removed", "folded"] as const) {
    for (const when of ["carried", "flying"] as const) {
      test(`the target column is ${gone} while the card is ${when}`, async () => {
        const onMove = vi.fn();
        const screen = await render(app(BOARD, { onMove }));
        const clock = frames();
        await carry("a", "{ArrowRight}");
        await clock.step(30);
        if (when === "flying") {
          await userEvent.keyboard(" ");
          await clock.step(2);
        }
        await screen.rerender(
          gone === "removed"
            ? app(without("doing"), { onMove })
            : app(BOARD, { onMove, collapsed: ["doing"] }),
        );
        await clock.step(3);
        if (when === "carried") await userEvent.keyboard(" ");
        await clock.step(200);
        expect(lifted()).toBeNull();
        expect(onMove).not.toHaveBeenCalled();
      });
    }

    test(`the source column is ${gone} while the card is flying home`, async () => {
      const screen = await render(app(BOARD));
      const clock = frames();
      await carry("a", "{ArrowDown}");
      await clock.step(10);
      await userEvent.keyboard("{Escape}");
      await clock.step(1);
      await screen.rerender(
        gone === "removed" ? app(without("todo")) : app(BOARD, { collapsed: ["todo"] }),
      );
      await clock.step(200);
      expect(lifted()).toBeNull();
      // Nothing is left holding the board: another card can be picked up.
      await carry("d");
      expect(said()).toContain("Picked up Card d");
      await userEvent.keyboard("{Escape}");
      await clock.step(200);
    });
  }

  test("a controlled fold the app refuses is not announced, nor asked again while held", async () => {
    const onCollapsedChange = vi.fn();
    await render(<Board collapsed={["doing"]} onCollapsedChange={onCollapsedChange} />);
    const clock = frames();
    let wall = 5000;
    const time = vi.spyOn(performance, "now").mockImplementation(() => wall);
    onTestFinished(() => time.mockRestore());
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 20, from.y);
    await clock.step(2);
    const to = middle(column("doing"));
    move(to.x, from.y + 100);
    await clock.step(2);
    move(to.x, to.y);
    await clock.step(90, () => {
      wall += 25;
    });
    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
    expect(said()).not.toContain("expanded");
    up(to.x, to.y);
    await clock.step(150);
    expect(lifted()).toBeNull();
  });

  test("a card moved by the app while it is carried drops from where it is now", async () => {
    const onMove = vi.fn();
    const screen = await render(app(BOARD, { onMove }));
    const clock = frames();
    await carry("a");
    await screen.rerender(
      app(moved(BOARD, { id: "a", from: "todo", to: "doing", index: 0 }), { onMove }),
    );
    await clock.step(2);
    // Back where it was at pickup: that is now a move.
    await userEvent.keyboard("{ArrowLeft}");
    await clock.step(20);
    await userEvent.keyboard(" ");
    await clock.step(200);
    expect(onMove).toHaveBeenCalledWith({ id: "a", from: "doing", to: "todo", index: 0 });
  });

  test("the lifted card shows the data as it is now", async () => {
    const screen = await render(app(BOARD));
    frames();
    await carry("a");
    const renamed = BOARD.map((c) => ({
      ...c,
      items: c.items.map((item) => (item.id === "a" ? { ...item, title: "New name" } : item)),
    }));
    await screen.rerender(app(renamed));
    await expect.poll(() => lifted()?.textContent).toBe("New name");
    await userEvent.keyboard("{Escape}");
  });

  test("a carried card that is removed hands focus on, and says so", async () => {
    const screen = await render(app(BOARD));
    const clock = frames();
    await carry("b", "{ArrowRight}");
    await screen.rerender(
      app(BOARD.map((c) => ({ ...c, items: c.items.filter((i) => i.id !== "b") }))),
    );
    await clock.step(3);
    expect(lifted()).toBeNull();
    expect(said()).toBe("Card b is no longer on the board.");
    await expect.poll(() => document.activeElement).toBe(cardEl("c"));
  });

  test("with its column removed too, focus goes to the next column", async () => {
    const screen = await render(app(BOARD));
    frames();
    await carry("d");
    await screen.rerender(app(without("doing")));
    await expect
      .poll(() => document.activeElement)
      .toBe(column("done").querySelector(slot("kanban-collapse")));
  });

  for (const when of ["held", "settling"] as const) {
    test(`a column removed while ${when} ends its drag`, async () => {
      const onColumnMove = vi.fn();
      const screen = await render(app(BOARD, { onColumnMove }));
      const clock = frames();
      const head = column("todo").querySelector(slot("kanban-header")) as Element;
      const r = head.getBoundingClientRect();
      down(head, r.left + 30, r.top + 10);
      move(r.left + 40, r.top + 10);
      move(r.left + 360, r.top + 10);
      await clock.step(20);
      if (when === "settling") up(r.left + 360, r.top + 10);
      await screen.rerender(app(without("todo"), { onColumnMove }));
      await clock.step(200);
      expect(onColumnMove).not.toHaveBeenCalled();
      expect(q(slot("kanban")).dataset.dragging).toBeUndefined();
      expect(document.documentElement.style.userSelect).toBe("");
      expect(all(slot("kanban-column")).map((c) => c.dataset.id)).toEqual(["doing", "done"]);
    });
  }

  test("a column drop counts positions among the columns there are now", async () => {
    const onColumnMove = vi.fn();
    const four = [...BOARD, { id: "later", title: "Later", items: [] as Card[] }];
    const screen = await render(app(four, { onColumnMove }));
    const clock = frames();
    const head = column("doing").querySelector(slot("kanban-header")) as Element;
    const r = head.getBoundingClientRect();
    down(head, r.left + 30, r.top + 10);
    move(r.left + 40, r.top + 10);
    move(r.left + 320, r.top + 10);
    await clock.step(30);
    await screen.rerender(app(four.slice(1), { onColumnMove }));
    await clock.step(30);
    up(r.left + 320, r.top + 10);
    await clock.step(200);
    expect(onColumnMove).toHaveBeenCalledWith({ id: "doing", from: 0, to: 1 });
  });
});

describe("pointers", () => {
  const other = (type: string, x: number, y: number) =>
    window.dispatchEvent(new PointerEvent(type, { ...at(x, y, "touch"), pointerId: 2 }));

  test("a second finger neither moves nor drops the card", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 90, from.y);
    await clock.step(30);
    const before = (lifted() as HTMLElement).getBoundingClientRect().left;
    const target = middle(column("done"));
    other("pointermove", target.x, target.y);
    other("pointerup", target.x, target.y);
    other("pointercancel", target.x, target.y);
    await clock.step(60);
    expect((lifted() as HTMLElement).getBoundingClientRect().left).toBeCloseTo(before, 0);
    up(from.x + 90, from.y);
    await clock.step(200);
    expect(onMove).not.toHaveBeenCalled();
    expect(lifted()).toBeNull();
  });

  test("a second finger neither moves nor drops the column", async () => {
    const onColumnMove = vi.fn();
    await render(<Board movable onColumnMove={onColumnMove} />);
    const clock = frames();
    const head = column("todo").querySelector(slot("kanban-header")) as Element;
    const r = head.getBoundingClientRect();
    down(head, r.left + 30, r.top + 10);
    move(r.left + 40, r.top + 10);
    await clock.step(5);
    other("pointermove", r.left + 360, r.top + 10);
    other("pointerup", r.left + 360, r.top + 10);
    await clock.step(30);
    expect(column("todo").dataset.lifted).toBe("true");
    up(r.left + 40, r.top + 10);
    await clock.step(200);
    expect(onColumnMove).not.toHaveBeenCalled();
  });

  test("one drag at a time: a card holds off columns, and a column holds off cards", async () => {
    await render(<Board movable />);
    const clock = frames();
    const header = () => column("doing").querySelector(slot("kanban-header")) as Element;
    const second = (el: Element, x: number, y: number) => {
      el.dispatchEvent(
        new PointerEvent("pointerdown", { ...at(x, y), pointerId: 2, bubbles: true }),
      );
      window.dispatchEvent(
        new PointerEvent("pointermove", { ...at(x + 40, y), pointerId: 2, bubbles: true }),
      );
    };
    let from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 30, from.y);
    await clock.step(5);
    let h = header().getBoundingClientRect();
    second(header(), h.left + 30, h.top + 10);
    await clock.step(3);
    expect(q(slot("kanban")).dataset.dragging).toBe("card");
    expect(column("doing").dataset.lifted).toBeUndefined();
    up(from.x + 30, from.y);
    await clock.step(200);
    expect(document.documentElement.style.userSelect).toBe("");

    h = header().getBoundingClientRect();
    down(header(), h.left + 30, h.top + 10);
    move(h.left + 40, h.top + 10);
    await clock.step(3);
    from = grab("a");
    second(cardEl("a"), from.x, from.y);
    await clock.step(3);
    expect(lifted()).toBeNull();
    up(h.left + 40, h.top + 10);
    await clock.step(200);
    expect(document.documentElement.style.userSelect).toBe("");
  });

  test("two boards held at once give text selection back", async () => {
    await render(
      <>
        {app(BOARD)}
        {app(BOARD)}
      </>,
    );
    const clock = frames();
    const [one, two] = all(`${slot("kanban-list")} > [data-id="a"]`) as [HTMLElement, HTMLElement];
    const press = (el: Element, pointerId: number) => {
      const r = el.getBoundingClientRect();
      const init = { ...at(r.left + 40, r.top + 16), pointerId };
      el.dispatchEvent(new PointerEvent("pointerdown", init));
      window.dispatchEvent(
        new PointerEvent("pointermove", { ...init, clientX: r.left + 70, bubbles: true }),
      );
      return () => window.dispatchEvent(new PointerEvent("pointerup", init));
    };
    const first = press(one, 1);
    const second = press(two, 2);
    await clock.step(5);
    first();
    await clock.step(200);
    second();
    await clock.step(200);
    expect(document.documentElement.style.userSelect).toBe("");
  });

  test("a picture in a card does not start the browser's own drag", async () => {
    const image =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20'/%3E";
    await render(
      app(BOARD, {
        onColumnMove: () => {},
        renderCard: (item) => <img alt={item.title} src={image} />,
      }),
    );
    const dragstart = (el: Element) => {
      const event = new DragEvent("dragstart", { bubbles: true, cancelable: true });
      el.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(dragstart(q('img[alt="Card a"]'))).toBe(true);
    expect(dragstart(column("todo").querySelector(slot("kanban-header")) as Element)).toBe(true);
  });
});

describe("rest", () => {
  test("a card held by the keys stops the loop once it sits still, and starts it again", async () => {
    const onMove = vi.fn();
    await render(<Board onMove={onMove} />);
    const clock = frames();
    cardEl("a").focus();
    await userEvent.keyboard(" ");
    const request = window.requestAnimationFrame as unknown as ReturnType<typeof vi.fn>;
    await clock.step(200);
    let count = request.mock.calls.length;
    await clock.step(5);
    expect(request.mock.calls.length).toBe(count);
    await userEvent.keyboard("{ArrowDown}");
    expect(request.mock.calls.length).toBeGreaterThan(count);
    await clock.step(200);
    count = request.mock.calls.length;
    await clock.step(5);
    expect(request.mock.calls.length).toBe(count);
    window.dispatchEvent(new Event("resize"));
    expect(request.mock.calls.length).toBeGreaterThan(count);
    await userEvent.keyboard(" ");
    await clock.step(200);
    expect(onMove).toHaveBeenCalledWith(expect.objectContaining({ id: "a", index: 1 }));
  });

  test("a column the keys reach out of view is scrolled to", async () => {
    await render(
      <div style={{ inlineSize: 320 }}>
        <Kanban.Root columns={BOARD} renderCard={(c) => c.title} onMove={() => {}} />
      </div>,
    );
    const clock = frames();
    cardEl("a").focus();
    await userEvent.keyboard(" ");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowRight}");
    await clock.step(60);
    const board = q(slot("kanban-board")).getBoundingClientRect();
    expect(column("done").getBoundingClientRect().right).toBeLessThanOrEqual(board.right + 1);
    await userEvent.keyboard("{Escape}");
    await clock.step(200);
  });

  test("a second fold takes over from the first", async () => {
    await render(<Board />);
    const runs: Animation[] = [];
    const native = Element.prototype.animate;
    const animate = vi.spyOn(Element.prototype, "animate").mockImplementation(function (
      this: Element,
      ...args
    ) {
      const run = native.apply(this, args);
      if (this === column("todo")) {
        run.pause();
        runs.push(run);
      }
      return run;
    });
    onTestFinished(() => animate.mockRestore());
    (q(slot("kanban-collapse")) as HTMLElement).click();
    await expect.poll(() => runs.length).toBe(1);
    (q(slot("kanban-strip")) as HTMLElement).click();
    await expect.poll(() => runs.length).toBe(2);
    await expect.poll(() => runs[0]?.playState).not.toBe("paused");
    await macro();
    const content = column("todo").querySelector<HTMLElement>(
      slot("kanban-content"),
    ) as HTMLElement;
    expect(column("todo").dataset.morphing).toBe("");
    expect(content.style.width).not.toBe("");
    runs[1]?.finish();
    await expect.poll(() => column("todo").dataset.morphing).toBeUndefined();
    expect(content.style.width).toBe("");
  });
});

describe("parts", () => {
  test("every element the board draws has a data-slot", async () => {
    const menu = (): KanbanMenuItem[] => [{ id: "p", label: "Priority", onSelect: () => {} }];
    await render(
      <Board movable columnMenu={menu} defaultCollapsed={["done"]} onAddCard={() => {}} />,
    );
    const clock = frames();
    const missing = () =>
      [...q(slot("kanban")).querySelectorAll("div, span, ul, li, button")]
        // The app's own content, and the insides of a Button, are not the board's parts.
        .filter(
          (el) =>
            !el.closest("[data-state], .ow-button__layer, .ow-button__glyph") &&
            !(el as HTMLElement).dataset.slot,
        )
        .map((el) => el.outerHTML.slice(0, 80));
    expect(missing()).toEqual([]);
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 200, from.y);
    await clock.step(10);
    expect(missing()).toEqual([]);
    up(from.x + 200, from.y);
    await clock.step(200);
    clock.restore();
    await userEvent.click(q(slot("kanban-menu-trigger")));
    await expect.poll(() => document.querySelector('[role="menu"]')).not.toBeNull();
    // Icons and the goo's filter are drawing, not parts; the focus guards are Base UI's.
    const inMenu = [...q(slot("menu-positioner")).querySelectorAll("div, span")].filter(
      (el) =>
        !el.hasAttribute("data-slot") &&
        !el.hasAttribute("data-base-ui-focus-guard") &&
        !el.closest('[role^="menuitem"]'),
    );
    expect(inMenu.map((el) => el.outerHTML.slice(0, 80))).toEqual([]);
    expect(q(slot("kanban-menu-run")).className).toBe("ow-kanban__menu-run");
  });

  test("the pour is redrawn when the resting menu changes size", async () => {
    const menu = (): KanbanMenuItem[] => [{ id: "p", label: "Priority", onSelect: () => {} }];
    await render(<Board columnMenu={menu} />);
    await userEvent.click(q(slot("kanban-menu-trigger")));
    const positioner = () => q(slot("menu-positioner"));
    await expect.poll(() => positioner().dataset.pour).toBe("rest");
    const bud = () => q(slot("kanban-pour-bud")).querySelector("path")?.getAttribute("d");
    const before = bud();
    const trigger = q(slot("kanban-menu-trigger"));
    // The menu is pushed away from its button, as a flip or a shift does.
    trigger.style.transform = "translateX(-30px)";
    positioner().style.marginTop = "12px";
    await expect.poll(bud).not.toBe(before);
    expect(positioner().dataset.pour).toBe("rest");
  });

  test("the strip's timer runs on wall time, not frames", async () => {
    await render(<Board defaultCollapsed={["doing"]} />);
    const clock = frames();
    let wall = 5000;
    const time = vi.spyOn(performance, "now").mockImplementation(() => wall);
    onTestFinished(() => time.mockRestore());
    const from = grab("a");
    down(cardEl("a"), from.x, from.y);
    move(from.x + 20, from.y);
    await clock.step(2);
    const to = middle(column("doing"));
    move(to.x, from.y + 100);
    await clock.step(2);
    move(to.x, to.y);
    await clock.step(60);
    expect(column("doing").dataset.collapsed).toBe("true");
    wall += 700;
    await clock.step(3);
    expect(column("doing").dataset.collapsed).toBeUndefined();
    up(to.x, to.y);
    await clock.step(150);
  });
});

/** A board whose app answers "add" with `add`: by default, one card at the column's end. */
function Adding({
  add = (columns, id) =>
    columns.map((column) =>
      column.id === id ? { ...column, items: [...column.items, card("new")] } : column,
    ),
  onAdd,
  columns: start = BOARD,
  ...props
}: Extra & {
  add?: (columns: Column[], id: string) => Column[];
  onAdd?: (column: Column) => void;
}): ReactElement {
  const [columns, setColumns] = useState(start);
  return (
    <div style={{ inlineSize: 900 }}>
      <Kanban.Root<Card>
        columns={columns}
        getLabel={(item) => item.title}
        renderCard={(item) => <p style={{ margin: 0 }}>{item.title}</p>}
        onMove={(move) => setColumns((all) => moved(all, move))}
        onAddCard={(column) => {
          onAdd?.(column);
          setColumns((all) => add(all, column.id));
        }}
        {...props}
      />
    </div>
  );
}

const plus = (id: string) => q<HTMLButtonElement>(`[data-id="${id}"] ${slot("kanban-add")}`);
const footer = (id: string) =>
  q<HTMLButtonElement>(`[data-id="${id}"] ${slot("kanban-add-footer")}`);
const append = (columns: Column[], id: string, ...cards: string[]) =>
  columns.map((column) =>
    column.id === id ? { ...column, items: [...column.items, ...cards.map(card)] } : column,
  );

/** Records what WAAPI was asked to do. */
function animations() {
  const runs: { el: Element; frames: Keyframe[] }[] = [];
  const native = Element.prototype.animate;
  const spy = vi.spyOn(Element.prototype, "animate").mockImplementation(function (
    this: Element,
    ...args
  ) {
    runs.push({ el: this, frames: args[0] as Keyframe[] });
    return native.apply(this, args);
  });
  onTestFinished(() => spy.mockRestore());
  return runs;
}

describe("add a card", () => {
  test("without onAddCard there are no add buttons", async () => {
    await render(<Board />);
    expect(all(slot("kanban-add"))).toHaveLength(0);
    expect(all(slot("kanban-add-footer"))).toHaveLength(0);
  });

  test("each open column draws both, and a strip neither", async () => {
    await render(<Adding defaultCollapsed={["done"]} />);
    expect(all(slot("kanban-add"))).toHaveLength(2);
    expect(all(slot("kanban-add-footer"))).toHaveLength(2);
    expect(plus("todo").getAttribute("aria-label")).toBe("Add card to To do");
    expect(footer("todo").textContent).toBe("Add card");
    expect(plus("todo").classList.contains("ow-kanban__add")).toBe(true);
    expect(footer("todo").classList.contains("ow-kanban__add-footer")).toBe(true);
    // In the header before the menu; the footer after the list.
    const menu = column("todo").querySelector(slot("kanban-menu-trigger")) as Element;
    expect(plus("todo").compareDocumentPosition(menu)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(footer("todo").previousElementSibling?.getAttribute("data-slot")).toBe("kanban-list");
  });

  test("the footer follows the Empty block, and labels replace both names", async () => {
    await render(
      <Adding labels={{ addCard: "Tambah kartu", addCardTo: (c) => `Tambah ke ${c}` }} />,
    );
    expect(plus("done").getAttribute("aria-label")).toBe("Tambah ke Done");
    expect(footer("done").textContent).toBe("Tambah kartu");
    expect(footer("done").previousElementSibling?.textContent).toBe("Drop cards here");
  });

  test("both call onAddCard with the column", async () => {
    const onAdd = vi.fn();
    await render(<Adding onAdd={onAdd} add={(columns) => columns} />);
    await userEvent.click(plus("doing"));
    await userEvent.click(footer("done"));
    expect(onAdd.mock.calls.map(([c]) => c)).toEqual([BOARD[1], BOARD[2]]);
  });

  for (const [name, button] of [
    ["header", plus],
    ["footer", footer],
  ] as const) {
    test(`focus goes to the card the ${name} button added`, async () => {
      await render(<Adding />);
      button("todo").focus();
      await userEvent.keyboard("{Enter}");
      await expect.poll(() => document.activeElement).toBe(cardEl("new"));
    });
  }

  test("the new card is scrolled into view", async () => {
    const many = append(BOARD, "todo", "e", "f", "g", "h", "i", "j", "k", "l");
    await render(
      <div style={{ blockSize: 200, overflow: "auto" }} data-testid="scroller">
        <Adding columns={many} />
      </div>,
    );
    plus("todo").focus({ preventScroll: true });
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => document.activeElement).toBe(cardEl("new"));
    const view = q('[data-testid="scroller"]').getBoundingClientRect();
    await expect
      .poll(() => cardEl("new").getBoundingClientRect().bottom)
      .toBeLessThanOrEqual(view.bottom + 1);
  });

  test("focus stays put unless that column gained exactly one card", async () => {
    for (const add of [
      (columns: Column[], id: string) => append(columns, id, "x", "y"),
      (columns: Column[]) => append(columns, "done", "x"),
      (columns: Column[]) => columns,
    ]) {
      const screen = await render(<Adding add={add} />);
      plus("todo").focus();
      await userEvent.keyboard("{Enter}");
      await macro();
      expect(document.activeElement).toBe(plus("todo"));
      await screen.unmount();
    }
  });

  test("an app that moves focus, as a dialog does, keeps it", async () => {
    let add = () => {};
    function Dialogish() {
      const [columns, setColumns] = useState(BOARD);
      add = () => setColumns((all) => append(all, "todo", "new"));
      return (
        <>
          <input aria-label="Title" />
          <Kanban.Root<Card>
            columns={columns}
            renderCard={(item) => item.title}
            onMove={() => {}}
            onAddCard={() => q("input").focus()}
          />
        </>
      );
    }
    await render(<Dialogish />);
    await userEvent.click(footer("todo"));
    expect(document.activeElement).toBe(q("input"));
    add();
    await expect.poll(() => ids("todo")).toContain("new");
    expect(document.activeElement).toBe(q("input"));
    // Nor once focus has come back to the button, as a closing dialog returns it.
    await userEvent.click(footer("todo"));
    footer("todo").focus();
    add = () => {};
    await macro();
    expect(document.activeElement).toBe(footer("todo"));
  });

  test("a card added later, once focus has been away, takes no focus", async () => {
    let add = () => {};
    function Later() {
      const [columns, setColumns] = useState(BOARD);
      add = () => setColumns((all) => append(all, "todo", "new"));
      return (
        <Kanban.Root<Card>
          columns={columns}
          renderCard={(item) => item.title}
          onMove={() => {}}
          onAddCard={() => {}}
        />
      );
    }
    await render(<Later />);
    plus("todo").focus();
    await userEvent.keyboard("{Enter}");
    cardEl("a").focus();
    plus("todo").focus();
    add();
    await expect.poll(() => ids("todo")).toContain("new");
    await macro();
    expect(document.activeElement).toBe(plus("todo"));
  });

  test("the buttons are not drag handles", async () => {
    await render(<Adding onColumnMove={() => {}} />);
    const clock = frames();
    for (const el of [plus("todo"), footer("todo")]) {
      const at_ = middle(el);
      down(el, at_.x, at_.y);
      move(at_.x + 60, at_.y);
      await clock.step(3);
      expect(q(slot("kanban")).dataset.dragging).toBeUndefined();
      up(at_.x + 60, at_.y);
    }
  });

  test("a drag measures the same with them, and they stay below the gap, out of reach", async () => {
    const measure = async (withAdd: boolean) => {
      const screen = await render(<Board onAddCard={withAdd ? () => {} : undefined} />);
      const clock = frames();
      const from = grab("a");
      down(cardEl("a"), from.x, from.y);
      move(from.x + 30, from.y);
      await clock.step(8);
      const target = middle(cardEl("d"));
      move(target.x, target.y + 30);
      await clock.step(90);
      const gap = column("doing").querySelector(slot("kanban-gap")) as HTMLElement;
      const out = {
        gap: gap.getBoundingClientRect().height,
        index: [...(gap.parentElement as Element).children].indexOf(gap),
        card: cardEl("d").getBoundingClientRect().top,
      };
      if (withAdd) {
        expect(footer("doing").getBoundingClientRect().top).toBeGreaterThanOrEqual(
          gap.getBoundingClientRect().bottom - 0.5,
        );
        for (const el of [plus("doing"), footer("doing")]) {
          expect(getComputedStyle(el).pointerEvents).toBe("none");
        }
      }
      up(target.x, target.y + 30);
      await clock.step(200);
      clock.restore();
      await screen.unmount();
      return out;
    };
    expect(await measure(true)).toEqual(await measure(false));
  });

  test("a new card drops in and those below slide down; nothing enters on mount", async () => {
    const runs = animations();
    await render(
      <Adding
        add={(columns, id) =>
          columns.map((c) => (c.id === id ? { ...c, items: [card("new"), ...c.items] } : c))
        }
      />,
    );
    expect(runs).toHaveLength(0);
    await userEvent.click(plus("todo"));
    await expect.poll(() => ids("todo")).toEqual(["new", "a", "b", "c"]);
    const own = (el: Element) => runs.filter((run) => run.el === el).map((run) => run.frames);
    expect(own(cardEl("new"))[0]?.[0]).toMatchObject({ opacity: 0 });
    expect(String(own(cardEl("new"))[0]?.[0]?.transform)).toContain("translateY(-");
    const push = cardEl("new").offsetHeight + 8;
    for (const id of ["a", "b", "c"]) {
      expect(own(cardEl(id))[0]?.[0]?.transform).toBe(`translateY(${-push}px)`);
    }
    expect(own(cardEl("d"))).toHaveLength(0);
    await settle({ maxMs: 4000 });
    expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("with reduced motion a new card only fades in", async () => {
    await commands.setReducedMotion("reduce");
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    const runs = animations();
    await render(<Adding />);
    await userEvent.click(footer("todo"));
    await expect.poll(() => runs.length).toBe(1);
    expect(runs[0]?.frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
  });

  test("opening a column, or moving a card, is not a card arriving", async () => {
    await render(<Adding defaultCollapsed={["doing"]} />);
    const runs = animations();
    await userEvent.click(q(slot("kanban-strip")));
    await expect.poll(() => ids("doing")).toEqual(["d"]);
    expect(runs.some((run) => run.el === cardEl("d"))).toBe(false);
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
