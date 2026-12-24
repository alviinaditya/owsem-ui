import type { ReactElement } from "react";
import { describe, expect, onTestFinished, test, vi } from "vitest";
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

/**
 * Takes over rAF: frames run only when stepped, 1/60 s apart, so nothing here waits for the
 * browser to draw one (WebKit on CI can go over a second without).
 */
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
  onTestFinished(() => {
    request.mockRestore();
    cancel.mockRestore();
  });
  const step = async () => {
    now += 1000 / 60;
    const run = queue;
    queue = [];
    for (const [, cb] of run) cb(now);
    await new Promise((resolve) => setTimeout(resolve, 0)); // React renders
  };
  return {
    /** Steps until `check` passes, for 10 s of the board's own time. */
    async until(check: () => void) {
      for (let i = 0; i < 600; i++) {
        try {
          check();
          return;
        } catch {
          await step();
        }
      }
      check();
    },
  };
}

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
    const clock = frames();
    const source = box(card("a"));
    card("a").focus();
    card("a").dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    const lifted = () => q('[data-slot="kanban-card"][data-dragging]');
    await clock.until(() => {
      expect(Math.abs(box(lifted()).left - source.left)).toBeLessThan(0.6);
      expect(Math.abs(box(lifted()).top - source.top)).toBeLessThan(0.6);
    });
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

// A preview that fits itself into a smaller room with `transform: scale()`: fixed boxes count from
// that box and are scaled with it, while the pointer stays in screen px.
describe("Kanban in a scaled box", () => {
  const SCALE = 0.8;
  const scaled = (width: number, children: ReactElement) => (
    <div
      style={{
        inlineSize: width,
        transform: `scale(${SCALE})`,
        transformOrigin: "0 0",
        margin: "20px 0 0 30px",
      }}
    >
      {children}
    </div>
  );
  const kit = (onColumnMove = () => {}) => (
    <Kanban.Root
      columns={COLUMNS}
      onColumnMove={onColumnMove}
      renderCard={(item) => <p style={{ margin: 0 }}>Card {item.id}</p>}
      onMove={() => {}}
    />
  );
  const send = (target: EventTarget, type: string, x: number, y: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        clientX: x,
        clientY: y,
        pointerId: 1,
        pointerType: "mouse",
        button: 0,
        bubbles: true,
        cancelable: true,
      }),
    );
  const near = (a: number, b: number) => Math.abs(a - b) < 1.5;
  const lifted = () => q('[data-slot="kanban-card"][data-dragging]');
  const column = (id: string) => q(`[data-slot="kanban-column"][data-id="${id}"]`);

  /** Takes a card by a point inside it and tears it off. */
  const tear = (id: string) => {
    const clock = frames();
    const source = box(card(id));
    const grip = { x: 40, y: 12 };
    send(card(id), "pointerdown", source.left + grip.x, source.top + grip.y);
    send(window, "pointermove", source.left + grip.x + 100, source.top + grip.y);
    const to = async (x: number, y: number) => {
      send(window, "pointermove", x, y);
      await clock.until(() => {
        expect(near(box(lifted()).left, x - grip.x)).toBe(true);
        expect(near(box(lifted()).top, y - grip.y)).toBe(true);
      });
    };
    return { clock, source, to };
  };

  test("the lifted card and its goo stay under the pointer, at its size", async () => {
    await render(scaled(900, kit()));
    const { clock, source, to } = tear("a");
    await to(source.left + 150, source.top + 90);
    expect(box(lifted()).width).toBeCloseTo(source.width * 1, -1);
    const goo = all("kanban-goo")[1] as HTMLElement;
    const body = goo.lastElementChild as Element;
    await clock.until(() => {
      expect(near(box(body).left, box(lifted()).left)).toBe(true);
      expect(near(box(body).width, box(lifted()).width)).toBe(true);
    });
    send(window, "pointerup", source.left + 150, source.top + 90);
  });

  test("the gap is where the card is, and as tall as it", async () => {
    await render(scaled(900, kit()));
    const full = box(card("a")).height;
    const { clock, to } = tear("a");
    const c = box(card("c"));
    const gap = () => column("doing").querySelector('[data-slot="kanban-gap"]');
    await to(c.left + 30, c.top - 8);
    await clock.until(() => {
      expect(gap()?.nextElementSibling).toBe(card("c"));
      expect(near(box(gap() as Element).height, full + 8 * SCALE)).toBe(true);
    });
    await to(c.left + 30, c.bottom + 60);
    await clock.until(() => expect(gap()?.previousElementSibling).toBe(card("c")));
    send(window, "pointerup", c.left + 30, c.bottom + 60);
  });

  test("it scrolls at the edges of the board as shown, not of its layout box", async () => {
    await render(scaled(450, kit()));
    const scroller = q('[data-slot="kanban-board"]');
    const view = box(scroller);
    const { clock, to } = tear("a");
    await to(view.left + view.width / 2, view.top + 80);
    expect(scroller.scrollLeft).toBe(0);
    send(window, "pointermove", view.right - 6, view.top + 80);
    await clock.until(() => expect(scroller.scrollLeft).toBeGreaterThan(40));
    send(window, "pointerup", view.right - 6, view.top + 80);
  });

  test("a dragged column stays under the pointer", async () => {
    await render(scaled(900, kit()));
    const clock = frames();
    const head = column("todo").querySelector('[data-slot="kanban-header"]') as Element;
    const start = box(column("todo"));
    const from = { x: start.left + 30, y: box(head).top + 8 };
    send(head, "pointerdown", from.x, from.y);
    send(window, "pointermove", from.x + 10, from.y);
    send(window, "pointermove", from.x + 90, from.y);
    // It is taken where the pointer is when the drag starts, 10px in.
    await clock.until(() => expect(near(box(column("todo")).left, start.left + 80)).toBe(true));
    send(window, "pointerup", from.x + 90, from.y);
  });

  test("a column folding grows from the size it was shown at", async () => {
    await render(scaled(900, kit()));
    const runs: Keyframe[][] = [];
    const native = Element.prototype.animate;
    const animate = vi.spyOn(Element.prototype, "animate").mockImplementation(function (
      this: Element,
      ...args
    ) {
      if (this === column("todo")) runs.push(args[0] as Keyframe[]);
      return native.apply(this, args);
    });
    onTestFinished(() => animate.mockRestore());
    (column("todo").querySelector('[data-slot="kanban-collapse"]') as HTMLElement).click();
    await expect.poll(() => runs.length).toBe(1);
    expect(Number.parseFloat(String(runs[0]?.[0]?.width))).toBeCloseTo(272, 0);
    expect(Number.parseFloat(String(runs[0]?.[1]?.width))).toBeCloseTo(48, 0);
  });

  test("the menu pours out of its trigger", async () => {
    await render(scaled(900, kit()));
    const clock = frames();
    const trigger = column("todo").querySelector(
      '[data-slot="kanban-menu-trigger"]',
    ) as HTMLElement;
    trigger.click();
    const positioner = () => q('[data-slot="menu-positioner"]');
    await clock.until(() => expect(positioner().dataset.pour).toBe("rest"));
    const dots = box(q('[data-slot="kanban-pour-dots"]'));
    const t = box(trigger);
    expect(Math.abs(dots.left + dots.width / 2 - (t.left + t.width / 2))).toBeLessThan(1);
    expect(Math.abs(dots.top + dots.height / 2 - (t.top + t.height / 2))).toBeLessThan(1);
    expect(dots.width).toBeCloseTo(t.width, 0);
  });
});

// The narrowest phone the docs check: 390px, less the preview's padding.
describe("Kanban on a phone", () => {
  test.each(["100%", "116%"])("nothing wraps or clips at %s text", async (fontSize) => {
    await render(
      <div style={{ inlineSize: 358, fontSize }}>
        <Kanban.Root
          columns={[
            { id: "todo", title: "To do", items: [{ id: "a" }] },
            { id: "doing", title: "In progress", items: [] },
          ]}
          defaultCollapsed={[]}
          onColumnMove={() => {}}
          renderCard={(item) => <p style={{ margin: 0 }}>Card {item.id}</p>}
          onMove={() => {}}
        />
      </div>,
    );
    for (const header of all("kanban-header")) {
      expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
    }
    for (const title of all("kanban-title")) {
      expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    }
    for (const empty of all("kanban-empty")) {
      expect(empty.scrollWidth).toBeLessThanOrEqual(empty.clientWidth);
      expect(box(empty).height).toBeLessThan(80);
    }
    const column = all("kanban-column")[0] as HTMLElement;
    expect(box(column).width).toBeLessThanOrEqual(358);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  });
});

describe("Kanban's add buttons", () => {
  test.each(["ltr", "rtl"] as const)("fit the column at 116% text, %s", async (dir) => {
    await render(
      <div dir={dir} style={{ inlineSize: 900, fontSize: "116%" }}>
        <Kanban.Root
          columns={COLUMNS}
          onAddCard={() => {}}
          renderCard={(item) => <p style={{ margin: 0 }}>Card {item.id}</p>}
          onMove={() => {}}
        />
      </div>,
    );
    const [todo] = all("kanban-column") as [HTMLElement];
    const add = todo.querySelector('[data-slot="kanban-add"]') as HTMLElement;
    const menu = todo.querySelector('[data-slot="kanban-menu-trigger"]') as HTMLElement;
    const foot = todo.querySelector('[data-slot="kanban-add-footer"]') as HTMLElement;
    expect(box(add).width).toBeCloseTo(box(menu).width, 0);
    expect(box(add).top).toBeCloseTo(box(menu).top, 0);
    if (dir === "rtl") expect(box(add).left).toBeGreaterThan(box(menu).left);
    else expect(box(add).left).toBeLessThan(box(menu).left);
    expect(box(foot).width).toBeCloseTo(box(card("a")).width, 0);
    expect(box(foot).top).toBeGreaterThanOrEqual(box(card("b")).bottom + 7);
    expect(box(foot).bottom).toBeLessThanOrEqual(box(todo).bottom - 5);
  });
});
