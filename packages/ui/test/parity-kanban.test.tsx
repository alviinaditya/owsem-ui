import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { Kanban as CssKanban, type KanbanColumn } from "../src/components/kanban/index";
import { buttonSlots, buttonVariants } from "../src/tailwind/button/button-variants";
import { Kanban as TwKanban } from "../src/tailwind/kanban/index";
import { kanbanSlots } from "../src/tailwind/kanban/kanban-variants";
import { glideSlots } from "../src/tailwind/lib/glide/glide-variants";
import { menuPopupVariants, menuSlots } from "../src/tailwind/menu/menu-variants";
import {
  BUTTON_RIPPLE,
  type Case,
  classNames,
  frame,
  measureFrom,
  PROPS,
  PSEUDO,
  setMedia,
  tailwindParity,
} from "./parity";

// Kanban in Tailwind CSS v4 (src/tailwind/kanban, with Button's ghost and Menu) against
// kanban.css, button.css, and menu.css.

const tw = tailwindParity(
  classNames(
    ...Object.values(kanbanSlots),
    ...Object.values(buttonSlots),
    ...Object.values(menuSlots),
    ...Object.values(glideSlots),
    buttonVariants({ variant: "ghost", size: "sm" }),
    menuPopupVariants(),
  ),
  [
    BUTTON_RIPPLE,
    {
      what: /^filter$/,
      part: /kanban-goo/,
      reason: "Each board names its own goo filter, so the two sides point at different ids.",
    },
    {
      what: /^transform$/,
      part: /span kanban-blob$/,
      reason:
        "A goo shape placed by the loop, rounded to a hundredth of a px from each side's place.",
    },
    {
      what: /^outline(Width|Color|Offset)$/,
      part: /div kanban-card/,
      reason:
        "Both sides carry a card and each lifted copy takes focus back, so only one shows the ring.",
    },
  ],
);

const props = [...PROPS, "writingMode", "order", "clipPath", "fontVariantNumeric", "filter"];
const pseudo = [...PSEUDO, "transformOrigin"];
const run = { props, pseudo };

type Item = { id: string };
const COLUMNS: KanbanColumn<Item>[] = [
  { id: "todo", title: "To do", items: [{ id: "First card" }, { id: "Second card" }] },
  { id: "doing", title: "Doing", items: [{ id: "Third card" }] },
  { id: "done", title: "Done", items: [] },
];

const make = (
  name: string,
  extra: { movable?: boolean; collapsed?: string[]; add?: boolean } = {},
): Case => {
  const view = (Kit: typeof CssKanban): ReactElement => (
    // Fixed boxes (the lifted card, the goo) sit in each side, and the board finds them there.
    <div style={{ transform: "translate(0)", inlineSize: 336, blockSize: 280 }}>
      <Kit.Root
        columns={COLUMNS}
        defaultCollapsed={extra.collapsed}
        onColumnMove={extra.movable ? () => {} : undefined}
        onAddCard={extra.add ? () => {} : undefined}
        renderCard={(item) => <span>{item.id}</span>}
        onMove={() => {}}
      />
    </div>
  );
  return { name, css: view(CssKanban), tw: view(TwKanban) };
};

const cases: Case[] = [
  make("plain"),
  make("movable", { movable: true }),
  make("add", { add: true, movable: true }),
  make("collapsed", { collapsed: ["todo", "done"] }),
];

const settleBoth = async () => {
  for (let i = 0; i < 90; i++) await frame();
};

describe("Kanban in Tailwind CSS v4 against kanban.css", () => {
  test("every part matches in the light theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, run);
  });

  test("and in the dark theme", { timeout: 60_000 }, async () => {
    await tw.parity(cases, { ...run, theme: "dark" });
  });

  test("and right to left", { timeout: 60_000 }, async () => {
    await tw.parity(cases, { ...run, dir: "rtl" });
  });

  test("and in forced colors", { timeout: 60_000 }, async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, run);
  });

  test("and with more contrast", { timeout: 60_000 }, async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, run);
  });

  test("a card carried by keyboard: the lifted copy, the gap, and the ghost", {
    timeout: 60_000,
  }, async () => {
    await tw.parity([make("carried")], {
      ...run,
      prepare: async (side) => {
        const card = side.querySelector<HTMLElement>('[data-slot="kanban-card"]') as HTMLElement;
        card.focus();
        card.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
        await expect.poll(() => side.querySelector('[data-slot="kanban-ghost"]')).not.toBeNull();
        await settleBoth();
      },
    });
  });

  test("the open column menu, at rest", { timeout: 60_000 }, async () => {
    const { container } = await tw.mount([make("menu", { movable: true })]);
    const read = async (side: string) => {
      const trigger = container.querySelector<HTMLElement>(
        `[data-side="${side}"] [data-slot="kanban-menu-trigger"]`,
      ) as HTMLElement;
      await userEvent.click(trigger);
      const popup = () => document.querySelector('[data-slot="kanban-menu"]');
      await expect.poll(() => popup()?.parentElement?.getAttribute("data-pour")).toBe("rest");
      await settleBoth();
      const parts = measureFrom(trigger, popup() as Element, props, pseudo);
      await userEvent.keyboard("{Escape}");
      await expect.poll(popup).toBeNull();
      return parts;
    };
    const css = await read("css");
    tw.expectParts("menu", css, await read("tw"));
  });
});
