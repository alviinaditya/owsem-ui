import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Kanban, type KanbanColumn } from "./index";

type Item = { id: string };
const COLUMNS: KanbanColumn<Item>[] = [
  {
    id: "todo",
    title: "A column with a very long name that has to be cut",
    items: [{ id: "a" }, { id: "b" }],
  },
  { id: "doing", title: "Doing", items: [{ id: "c" }] },
  { id: "done", title: "Done", items: [] },
];

const q = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector(selector) as T;
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)];
const box = (el: Element) => el.getBoundingClientRect();
const card = (id: string) => q(`[data-slot="kanban-card"][data-id="${id}"]`);

function board(props: {
  dir?: "ltr" | "rtl";
  width?: number;
  fontSize?: string;
  transform?: boolean;
}) {
  return (
    <div
      dir={props.dir}
      style={{
        inlineSize: props.width ?? 900,
        fontSize: props.fontSize,
        transform: props.transform ? "translate(120px, 60px)" : undefined,
      }}
    >
      <Kanban.Root
        columns={COLUMNS}
        defaultCollapsed={["done"]}
        onColumnMove={() => {}}
        renderCard={(item) => <p style={{ margin: 0 }}>Card {item.id}</p>}
        onMove={() => {}}
      />
    </div>
  );
}

describe("Kanban geometry", () => {
  test.each(["100%", "116%"])("columns, cards, and the header fit at %s text", async (fontSize) => {
    await render(board({ fontSize }));
    const [todo, doing, done] = all("kanban-column") as [HTMLElement, HTMLElement, HTMLElement];
    expect(box(todo).width).toBeCloseTo(272, 0);
    expect(box(done).width).toBeCloseTo(48, 0);
    expect(box(doing).left - box(todo).right).toBeCloseTo(14, 0);
    const tools = q('[data-slot="kanban-menu-trigger"]');
    expect(box(tools).right).toBeLessThanOrEqual(box(todo).right - 9);
    expect(box(tools).width).toBeGreaterThanOrEqual(24);
    expect(box(tools).width).toBeCloseTo(box(tools).height, 0);
    const title = todo.querySelector('[data-slot="kanban-title"]') as HTMLElement;
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    for (const el of all("kanban-card")) {
      expect(box(el).left).toBeGreaterThanOrEqual(
        box(el.closest('[data-slot="kanban-column"]') as Element).left + 9,
      );
    }
    const [first, second] = [card("a"), card("b")];
    expect(box(second).top - box(first).bottom).toBeCloseTo(8, 0);
  });

  test("mirrors right to left", async () => {
    await render(board({ dir: "rtl" }));
    const [todo, doing] = all("kanban-column") as [HTMLElement, HTMLElement];
    expect(box(todo).left).toBeGreaterThan(box(doing).left);
    const title = todo.querySelector('[data-slot="kanban-title"]') as HTMLElement;
    const menu = todo.querySelector('[data-slot="kanban-menu-trigger"]') as HTMLElement;
    expect(box(menu).left).toBeLessThan(box(title).left);
  });

  test("a board wider than its box scrolls inside it", async () => {
    await render(board({ width: 360 }));
    const scroller = q('[data-slot="kanban-board"]');
    expect(box(scroller).width).toBeLessThanOrEqual(360);
    expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth);
  });

  test("the lifted card and its goo sit on the card inside a transformed box", async () => {
    await render(board({ transform: true }));
    const source = box(card("a"));
    card("a").focus();
    card("a").dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    const lifted = () => document.querySelector('[data-slot="kanban-card"][data-dragging]');
    await expect.poll(lifted).not.toBeNull();
    await expect
      .poll(() => Math.abs(box(lifted() as Element).left - source.left))
      .toBeLessThan(0.6);
    await expect.poll(() => Math.abs(box(lifted() as Element).top - source.top)).toBeLessThan(0.6);
    // The goo's body is the card, in place.
    const goo = all("kanban-goo")[0] as HTMLElement;
    const body = box(goo.lastElementChild as Element);
    expect(body.left).toBeCloseTo(source.left, 0);
    expect(body.width).toBeCloseTo(source.width, 0);
  });

  test("forced colors draw the card without the goo, with an edge", async () => {
    await commands.setForcedColors("active");
    onTestFinished(() => commands.setForcedColors("none"));
    await render(board({}));
    expect(getComputedStyle(card("a")).outlineStyle).toBe("solid");
    card("a").focus();
    card("a").dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    await expect.poll(() => document.querySelector("[data-dragging]")).not.toBeNull();
    expect(all("kanban-goo")).toHaveLength(0);
  });
});
