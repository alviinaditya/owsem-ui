import { DirectionProvider } from "@base-ui/react/direction-provider";
import { describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { TOL } from "../../../test/geometry.ts";
import { Sidebar } from "./index";

const LONG = "A label that is far too long to fit beside the buttons of its row";

const Icon = () => (
  <Sidebar.ItemIcon>
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5" />
    </svg>
  </Sidebar.ItemIcon>
);

const actions = (count: number, name: string) => (
  <>
    {["one", "two", "three"].slice(0, count).map((nth) => (
      <Sidebar.ItemAction key={nth} aria-label={`${name} ${nth}`}>
        +
      </Sidebar.ItemAction>
    ))}
  </>
);

async function mount(dir: "ltr" | "rtl", fontSize: string) {
  const screen = await render(
    <DirectionProvider direction={dir}>
      <div dir={dir}>
        <Sidebar.Provider shortcut={false}>
          <Sidebar.Root style={{ inlineSize: 240, blockSize: 600, fontSize }}>
            <Sidebar.Content>
              <Sidebar.Group>
                <Sidebar.GroupLabel actions={actions(1, "group")}>{LONG}</Sidebar.GroupLabel>
                <Sidebar.List>
                  {[1, 2, 3].map((n) => (
                    <Sidebar.Item key={n} href={`#${n}`} actions={actions(n, `item${n}`)}>
                      <Icon />
                      {LONG}
                      <Sidebar.ItemBadge>12</Sidebar.ItemBadge>
                    </Sidebar.Item>
                  ))}
                  <Sidebar.SubMenu defaultOpen>
                    <Sidebar.SubMenuTrigger actions={actions(2, "sub")}>
                      <Icon />
                      {LONG}
                    </Sidebar.SubMenuTrigger>
                    <Sidebar.SubList>
                      <Sidebar.Item href="#a" actions={actions(1, "deep")}>
                        <Icon />
                        {LONG}
                      </Sidebar.Item>
                      <Sidebar.SubMenu defaultOpen>
                        <Sidebar.SubMenuTrigger>
                          <Icon />
                          Cycles
                        </Sidebar.SubMenuTrigger>
                        <Sidebar.SubList>
                          <Sidebar.Item href="#b">
                            <Icon />
                            Second level
                          </Sidebar.Item>
                        </Sidebar.SubList>
                      </Sidebar.SubMenu>
                    </Sidebar.SubList>
                  </Sidebar.SubMenu>
                </Sidebar.List>
              </Sidebar.Group>
            </Sidebar.Content>
          </Sidebar.Root>
        </Sidebar.Provider>
      </div>
    </DirectionProvider>,
  );
  const all = (selector: string) => [...screen.container.querySelectorAll<HTMLElement>(selector)];
  return { all, one: (selector: string) => all(selector)[0] as HTMLElement };
}

const box = (el: Element) => el.getBoundingClientRect();

/** Tabs on to `el`: actions show for the keyboard's focus, not a script's. */
async function tabTo(el: Element) {
  for (let i = 0; i < 40 && document.activeElement !== el; i++) await userEvent.tab();
  expect(document.activeElement).toBe(el);
}

describe.each([
  ["ltr", "100%"],
  ["rtl", "100%"],
  ["ltr", "116%"],
  ["rtl", "116%"],
] as const)("Sidebar sub-items and actions, %s at %s", (dir, fontSize) => {
  /** The distance from the inline start edge of `of` to that of `el`. */
  const start = (el: Element, of: Element) =>
    dir === "ltr" ? box(el).left - box(of).left : box(of).right - box(el).right;
  /** Whether `a` ends before `b` starts, along the line. */
  const precedes = (a: Element, b: Element) =>
    dir === "ltr" ? box(a).right <= box(b).left + TOL : box(a).left >= box(b).right - TOL;

  const em = (all: (s: string) => HTMLElement[]) =>
    Number.parseFloat(getComputedStyle(all("[data-slot=sidebar]")[0] as HTMLElement).fontSize) / 14;

  test("each level indents by the same step, and the guide runs under the parent's icon", async () => {
    const { all, one } = await mount(dir, fontSize);
    const unit = em(all);
    const top = one("[data-slot=sidebar-link]");
    const rows = all("[data-slot=sidebar-link], [data-slot=sidebar-sub-menu-trigger]");
    const level = (name: string, n: number) =>
      rows.filter((el) => el.textContent?.startsWith(name))[n] as HTMLElement;
    const first = level("A label", 4);
    const second = level("Second", 0);
    const step = 16 + 18 * unit;
    expect(Math.abs(start(first, top) - step)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(start(second, top) - 2 * step)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(start(level("Cycles", 0), top) - step)).toBeLessThanOrEqual(TOL);
    const list = one("[data-slot=sidebar-sub-list]");
    const icon = one("[data-slot=sidebar-sub-menu-trigger] [data-slot=sidebar-item-icon]");
    const line = dir === "ltr" ? box(list).left + 0.5 : box(list).right - 0.5;
    // The icon is 1rem and the gap 8px, whatever the font.
    expect(Math.abs(line - (box(icon).left + box(icon).width / 2))).toBeLessThanOrEqual(
      Math.abs(10 * unit - 10) + 0.5 + TOL,
    );
    expect(getComputedStyle(list).borderInlineStartWidth).toBe("1px");
  });

  test("showing the actions moves no row and keeps every height", async () => {
    const { all } = await mount(dir, fontSize);
    const unit = em(all);
    const rows = all("[data-slot=sidebar-link], [data-slot=sidebar-sub-menu-trigger]");
    const measure = () => rows.map((el) => [box(el).top, box(el).height, box(el).width]);
    const rest = measure();
    const moved = () =>
      Math.max(
        ...measure().flatMap((row, i) => row.map((v, j) => Math.abs(v - (rest[i]?.[j] ?? 0)))),
      );
    for (const [, height] of rest) expect(Math.abs((height ?? 0) - 32 * unit)).toBeLessThan(0.6);
    for (const row of rows) {
      await tabTo(row);
      expect(moved()).toBeLessThan(0.5);
    }
  });

  test("the label is cut before the buttons and never runs under them", async () => {
    const { all } = await mount(dir, fontSize);
    const unit = em(all);
    for (const row of all("[data-actions]")) {
      const focus = row.querySelector<HTMLElement>(
        "a, button, [data-slot=sidebar-sub-menu-trigger]",
      );
      // The header's own focus is on its button.
      await tabTo(focus as HTMLElement);
      const buttons = [...row.querySelectorAll(":scope > * > [data-slot=sidebar-item-action]")];
      const label = row.querySelector<HTMLElement>(
        ":scope > [data-slot=sidebar-group-label], :scope > * > [data-slot=sidebar-label]",
      ) as HTMLElement;
      expect(getComputedStyle(label).textOverflow).toBe("ellipsis");
      expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
      for (const button of buttons) {
        expect(precedes(label, button), row.textContent ?? "").toBe(true);
        expect(Math.abs(box(button).width - 24 * unit)).toBeLessThan(0.6);
        expect(Math.abs(box(button).height - 24 * unit)).toBeLessThan(0.6);
      }
      expect(buttons.length).toBeGreaterThan(0);
    }
  });

  test("the badge gives way and the chevron stays where it was", async () => {
    const { all, one } = await mount(dir, fontSize);
    const item = one("[data-slot=sidebar-link]");
    const badge = item.querySelector("[data-slot=sidebar-item-badge]") as HTMLElement;
    const chevron = one("[data-slot=sidebar-chevron] > svg");
    const sub = one("[data-slot=sidebar-sub-menu-trigger]");
    const was = box(chevron).left;
    expect(getComputedStyle(badge).opacity).toBe("1");
    await tabTo(item);
    expect(getComputedStyle(badge).opacity).toBe("0");
    expect(getComputedStyle(badge).position).toBe("absolute");
    expect(item.textContent).toContain("12");
    await tabTo(sub);
    expect(Math.abs(box(chevron).left - was)).toBeLessThan(0.5);
    for (const button of all("[data-slot=sidebar-sub-row] [data-slot=sidebar-item-action]").slice(
      0,
      2,
    )) {
      expect(precedes(button, chevron)).toBe(true);
    }
  });

  test("the actions sit in the middle of their row", async () => {
    const { all } = await mount(dir, fontSize);
    for (const row of all("[data-actions]")) {
      const of = row.querySelector(
        ":scope > a, :scope > button, :scope > [data-slot=sidebar-group-label]",
      ) as HTMLElement;
      const button = row.querySelector("[data-slot=sidebar-item-action]") as HTMLElement;
      // The group label's line is above its 6px bottom padding.
      const pad = of.dataset.slot === "sidebar-group-label" ? 6 : 0;
      const centre = box(of).top + (box(of).height - pad) / 2;
      expect(Math.abs(box(button).top + box(button).height / 2 - centre)).toBeLessThan(0.6);
    }
  });

  const triggers = async () => {
    const count = 3;
    const screen = await render(
      <DirectionProvider direction={dir}>
        <div dir={dir}>
          <Sidebar.Provider shortcut={false}>
            <Sidebar.Root style={{ inlineSize: 240, fontSize }}>
              <Sidebar.List>
                <Sidebar.SubMenu>
                  <Sidebar.SubMenuTrigger
                    icon={null}
                    showActions="always"
                    actions={actions(2, "bare")}
                  >
                    {LONG}
                  </Sidebar.SubMenuTrigger>
                </Sidebar.SubMenu>
                <Sidebar.SubMenu>
                  <Sidebar.SubMenuTrigger>Projects ({count})</Sidebar.SubMenuTrigger>
                </Sidebar.SubMenu>
                <Sidebar.SubMenu>
                  <Sidebar.SubMenuTrigger>
                    <span>Teams</span>
                  </Sidebar.SubMenuTrigger>
                </Sidebar.SubMenu>
                <Sidebar.SubMenu>
                  <Sidebar.SubMenuTrigger showActions="always" actions={actions(1, "badge")}>
                    <span>Inbox</span>
                    <Sidebar.ItemBadge>4</Sidebar.ItemBadge>
                  </Sidebar.SubMenuTrigger>
                </Sidebar.SubMenu>
              </Sidebar.List>
            </Sidebar.Root>
          </Sidebar.Provider>
        </div>
      </DirectionProvider>,
    );
    return [
      ...screen.container.querySelectorAll<HTMLElement>("[data-slot=sidebar-sub-menu-trigger]"),
    ];
  };
  /** From the inline end edge of `el` to that of `of`. */
  const end = (el: Element, of: Element) =>
    dir === "ltr" ? box(of).right - box(el).right : box(el).left - box(of).left;

  test("without a chevron, the trigger keeps the actions' room and they sit at the end", async () => {
    const [bare] = (await triggers()) as [HTMLElement];
    const label = bare.querySelector("[data-slot=sidebar-label]") as HTMLElement;
    const buttons = [...(bare.parentElement as HTMLElement).querySelectorAll("button[aria-label]")];
    expect(buttons).toHaveLength(2);
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    for (const button of buttons) expect(precedes(label, button)).toBe(true);
    expect(Math.abs(end(buttons[1] as Element, bare) - 4)).toBeLessThan(0.6);
  });

  test("the chevron is at the end whatever the children, and mixed text stays one piece", async () => {
    const [, mixed, element, badged] = (await triggers()) as HTMLElement[];
    const unit = Number.parseFloat(getComputedStyle(mixed as Element).fontSize) / 14;
    for (const row of [mixed, element, badged] as HTMLElement[]) {
      const chevron = row.querySelector("[data-slot=sidebar-chevron]") as Element;
      expect(Math.abs(end(chevron, row) - 10 * unit), row.textContent ?? "").toBeLessThan(0.6);
    }
    const labels = mixed?.querySelectorAll("[data-slot=sidebar-label]") as NodeListOf<Element>;
    expect(labels).toHaveLength(1);
    expect(labels[0]?.textContent).toBe("Projects (3)");
    // The badge stays beside the chevron, past the actions' room.
    const badge = badged?.querySelector("[data-slot=sidebar-item-badge]") as Element;
    const button = badged?.parentElement?.querySelector("button[aria-label]") as Element;
    expect(precedes(badge, button)).toBe(true);
    expect(
      precedes(button, badged?.querySelector("[data-slot=sidebar-chevron] > svg") as Element),
    ).toBe(true);
  });

  test("hovering a row shows its buttons at the end, inside it", async () => {
    const { one } = await mount(dir, fontSize);
    const item = one("[data-slot=sidebar-link]");
    await userEvent.hover(item);
    const button = one("[data-slot=sidebar-item-action]:not([aria-label^=group])");
    const end =
      dir === "ltr" ? box(item).right - box(button).right : box(button).left - box(item).left;
    expect(Math.abs(end - 4)).toBeLessThan(0.6);
  });
});
