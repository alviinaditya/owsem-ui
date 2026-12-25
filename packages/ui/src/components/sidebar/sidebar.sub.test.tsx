import { type ComponentProps, createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { Menu } from "../menu/index";
import { Sidebar } from "./index";

// Folding sub-items and the rows' actions.

const root = document.documentElement;

interface NavProps {
  active?: string;
  sub?: Partial<ComponentProps<typeof Sidebar.SubMenu>>;
  onAction?: () => void;
}

function Nav({ active, sub, onAction }: NavProps) {
  const item = (href: string, name: string, props?: object) => (
    <Sidebar.Item href={href} active={href === active} {...props}>
      {name}
    </Sidebar.Item>
  );
  return (
    <Sidebar.Root aria-label="App" style={{ blockSize: 500 }}>
      <Sidebar.Content>
        <Sidebar.Indicator />
        <Sidebar.Group>
          <Sidebar.GroupLabel
            actions={<Sidebar.ItemAction aria-label="New project">+</Sidebar.ItemAction>}
          >
            Workspace
          </Sidebar.GroupLabel>
          <Sidebar.List>
            {item("#inbox", "Inbox", {
              actions: (
                <Sidebar.ItemAction aria-label="Mute inbox" onClick={onAction}>
                  m
                </Sidebar.ItemAction>
              ),
            })}
            <Sidebar.SubMenu {...sub}>
              <Sidebar.SubMenuTrigger
                actions={
                  <Menu.Root>
                    <Sidebar.ItemAction aria-label="Projects options" render={<Menu.Trigger />}>
                      …
                    </Sidebar.ItemAction>
                    <Menu.Popup>
                      <Menu.Item>Rename</Menu.Item>
                    </Menu.Popup>
                  </Menu.Root>
                }
              >
                Projects
              </Sidebar.SubMenuTrigger>
              <Sidebar.SubList>
                {item("#atlas", "Atlas")}
                <Sidebar.SubMenu>
                  <Sidebar.SubMenuTrigger>Beacon</Sidebar.SubMenuTrigger>
                  <Sidebar.SubList>{item("#issues", "Issues")}</Sidebar.SubList>
                </Sidebar.SubMenu>
              </Sidebar.SubList>
            </Sidebar.SubMenu>
            {item("#after", "Settings")}
          </Sidebar.List>
        </Sidebar.Group>
      </Sidebar.Content>
    </Sidebar.Root>
  );
}

function App(props: NavProps & ComponentProps<typeof Sidebar.Provider>) {
  const { active, sub, onAction, ...provider } = props;
  return (
    <Sidebar.Provider shortcut={false} {...provider}>
      <Nav {...{ ...(active ? { active } : {}), ...(sub ? { sub } : {}) }} />
    </Sidebar.Provider>
  );
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const q = (selector: string) => document.querySelector<HTMLElement>(selector) as HTMLElement;
const byText = (selector: string, text: string) =>
  all(selector).find((el) => el.textContent?.startsWith(text)) as HTMLElement;
const link = (name: string) => byText("[data-slot=sidebar-link]", name);
const trigger = (name: string) => byText("[data-slot=sidebar-sub-menu-trigger]", name);
const action = (name: string) => q(`[aria-label="${name}"]`);
const panel = () => q("[data-slot=sidebar-sub-list]");
const actionsOf = (name: string) =>
  action(name).closest("[data-slot=sidebar-item-actions]") as HTMLElement;
const shown = (name: string) => getComputedStyle(actionsOf(name)).opacity;
const mid = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.top + r.height / 2;
};
/** How far the liquid is from the row it should sit on. */
const off = (row: () => HTMLElement) => () => {
  const body = q("[data-slot=sidebar-liquid] rect").getBoundingClientRect();
  const r = row().getBoundingClientRect();
  return Math.max(
    Math.abs(mid(q("[data-slot=sidebar-liquid] rect")) - mid(row())),
    Math.abs(body.left - r.left),
    Math.abs(body.right - r.right),
  );
};
const pill = () => q("[data-slot=sidebar-indicator]");
const dotX = () => Number(q("[data-slot=sidebar-liquid] circle:last-of-type").getAttribute("cx"));
/** Holds the marker's frames (its callback is named `flow`), to run them by hand, 20ms each. */
function frames() {
  const native = window.requestAnimationFrame.bind(window);
  const held = new Map<number, FrameRequestCallback>();
  let id = 0;
  let now = 0;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    if (callback.name !== "flow") return native(callback);
    held.set(--id, callback);
    return id;
  });
  const cancel = window.cancelAnimationFrame.bind(window);
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((handle) => {
    if (handle < 0) held.delete(handle);
    else cancel(handle);
  });
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const due = [...held.values()];
      held.clear();
      now += 20;
      for (const callback of due) callback(now);
    }
  };
  return {
    step,
    get held() {
      return held.size;
    },
    /** To the end of the move. */
    finish() {
      for (let i = 0; i < 200 && held.size; i++) step();
    },
  };
}
const park = async () => {
  const corner = document.createElement("div");
  corner.style.cssText = "position:fixed;bottom:0;right:0;width:4px;height:4px";
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
};

afterEach(async () => {
  vi.restoreAllMocks();
  await commands.setReducedMotion("no-preference");
  root.style.removeProperty("--ow-motion-scale");
  await park();
});

describe("Sidebar.SubMenu", () => {
  test("folded at first: the items are hidden, out of the tab order and unnamed", async () => {
    await render(<App />);
    const button = trigger("Projects");
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(panel().hidden).toBe(true);
    expect(link("Atlas").getClientRects()).toHaveLength(0);
    button.focus();
    // The row's own action, then the next row: nothing inside the fold.
    await userEvent.tab();
    expect(document.activeElement).toBe(action("Projects options"));
    await userEvent.tab();
    expect(document.activeElement).toBe(link("Settings"));
    expect(document.querySelector("li[data-slot=sidebar-sub-menu]")).not.toBeNull();
  });

  test("a click and the keyboard fold it, and onOpenChange gets Base UI's details", async () => {
    const onOpenChange = vi.fn();
    await render(<App sub={{ onOpenChange }} />);
    const button = trigger("Projects");
    await userEvent.click(button);
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(panel().id);
    expect(panel().hidden).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(
      true,
      expect.objectContaining({ reason: "trigger-press" }),
    );
    expect(q("[data-slot=sidebar-sub-items]").getAttribute("role")).toBe("list");
    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect.poll(() => panel().hidden).toBe(true);
    await userEvent.keyboard(" ");
    await expect.poll(() => panel().hidden).toBe(false);
  });

  test("controlled, and a canceled change stays put", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(!open)}>
            outside
          </button>
          <App sub={{ open, onOpenChange: setOpen }} />
        </>
      );
    }
    const screen = await render(<Controlled />);
    await screen.getByText("outside").click();
    await expect.poll(() => panel().hidden).toBe(false);
    await userEvent.click(trigger("Projects"));
    await expect.poll(() => panel().hidden).toBe(true);
    await screen.unmount();
    await render(<App sub={{ onOpenChange: (_, details) => details.cancel() }} />);
    await userEvent.click(trigger("Projects"));
    expect(trigger("Projects").getAttribute("aria-expanded")).toBe("false");
  });

  test("a folded branch over the current page says so, at every level", async () => {
    await render(<App active="#issues" />);
    const outer = trigger("Projects");
    await expect.poll(() => outer.hasAttribute("data-active-child")).toBe(true);
    expect(trigger("Beacon").hasAttribute("data-active-child")).toBe(true);
    await userEvent.click(outer);
    await expect.poll(() => outer.hasAttribute("data-active-child")).toBe(false);
    expect(trigger("Beacon").hasAttribute("data-active-child")).toBe(true);
    await userEvent.click(trigger("Beacon"));
    await expect.poll(() => trigger("Beacon").hasAttribute("data-active-child")).toBe(false);
  });

  test("a branch without the current page says nothing", async () => {
    await render(<App active="#after" />);
    expect(trigger("Projects").hasAttribute("data-active-child")).toBe(false);
  });

  test("the marker moves to the trigger on fold and back on unfold", async () => {
    await render(<App active="#atlas" sub={{ defaultOpen: true }} />);
    await expect.poll(off(() => link("Atlas"))).toBeLessThan(0.6);
    const run = frames();
    for (const row of [() => trigger("Projects"), () => link("Atlas")]) {
      await userEvent.click(trigger("Projects"));
      await expect.poll(() => pill().hasAttribute("data-moving")).toBe(true);
      // On its way, not there: a jump would be.
      run.step(3);
      expect(off(row)()).toBeGreaterThan(1);
      run.finish();
      expect(pill().hasAttribute("data-moving")).toBe(false);
      await expect.poll(off(row)).toBeLessThan(0.6);
      expect(row().hasAttribute("data-landed")).toBe(true);
    }
  });

  test("a change of target mid-shrink does not throw the drop sideways", async () => {
    function Switch() {
      const [active, setActive] = useState("#after");
      return (
        <>
          <button type="button" data-testid="deep" onClick={() => setActive("#atlas")}>
            deep
          </button>
          <button type="button" data-testid="top" onClick={() => setActive("#inbox")}>
            top
          </button>
          <App active={active} sub={{ defaultOpen: true }} />
        </>
      );
    }
    await render(<Switch />);
    await expect.poll(off(() => link("Settings"))).toBeLessThan(0.6);
    const run = frames();
    const start = dotX();
    q("[data-testid=deep]").click();
    await expect.poll(() => pill().hasAttribute("data-moving")).toBe(true);
    // Half of the shrink's 160ms.
    run.step(4);
    expect(Math.abs(dotX() - start)).toBeLessThan(0.5);
    q("[data-testid=top]").click();
    await expect.poll(() => link("Inbox").hasAttribute("data-active")).toBe(true);
    run.step();
    expect(Math.abs(dotX() - start)).toBeLessThan(0.5);
    run.finish();
    expect(off(() => link("Inbox"))()).toBeLessThan(0.6);
  });

  test("the dot sits in the middle of the gutter at every depth", async () => {
    await commands.setReducedMotion("reduce");
    await render(<App active="#issues" sub={{ defaultOpen: true }} />);
    await userEvent.click(trigger("Beacon"));
    await expect.poll(off(() => link("Issues"))).toBeLessThan(0.6);
    const dot = q("[data-slot=sidebar-liquid] circle:last-of-type").getBoundingClientRect();
    const row = link("Issues").getBoundingClientRect();
    expect(Math.abs(dot.left + dot.width / 2 - (row.left + 6))).toBeLessThan(0.5);
  });

  test("after a fold, nothing runs: no frames, no observer callbacks", async () => {
    let seen = 0;
    for (const name of ["ResizeObserver", "MutationObserver"] as const) {
      type Run = (...args: unknown[]) => void;
      const holder = window as unknown as Record<typeof name, new (callback: Run) => object>;
      const Native = holder[name];
      vi.spyOn(holder, name).mockImplementation(function counted(callback: Run) {
        return new Native((...args) => {
          seen++;
          callback(...args);
        });
      });
    }
    await render(<App active="#atlas" sub={{ defaultOpen: true }} />);
    await expect.poll(off(() => link("Atlas"))).toBeLessThan(0.6);
    const run = frames();
    await userEvent.click(trigger("Projects"));
    await expect.poll(() => pill().hasAttribute("data-moving")).toBe(true);
    run.finish();
    await expect.poll(() => panel().hidden).toBe(true);
    run.finish();
    await expect.poll(off(() => trigger("Projects"))).toBeLessThan(0.6);
    await park();
    const wait = () => new Promise((resolve) => setTimeout(resolve, 300));
    await wait();
    expect(seen).toBeGreaterThan(0);
    const before = seen;
    const asked = vi.mocked(window.requestAnimationFrame).mock.calls.length;
    await wait();
    expect(run.held).toBe(0);
    expect(vi.mocked(window.requestAnimationFrame).mock.calls.length).toBe(asked);
    expect(seen).toBe(before);
    expect(document.getAnimations().filter((a) => a.playState === "running")).toHaveLength(0);
  });

  test("folded over the current page, the trigger is described as holding it", async () => {
    const screen = await render(<App active="#atlas" />);
    const button = () => trigger("Projects");
    await expect.element(button()).toHaveAccessibleDescription("Contains the current page");
    await expect.element(button()).toHaveAccessibleName("Projects");
    await userEvent.click(button());
    await expect.poll(() => button().hasAttribute("aria-describedby")).toBe(false);
    await screen.unmount();
    await render(
      <Sidebar.Provider shortcut={false}>
        <Sidebar.List>
          <Sidebar.SubMenu>
            <Sidebar.SubMenuTrigger
              aria-describedby="more"
              labels={{ activeChild: "Berisi halaman ini" }}
            >
              Proyek
            </Sidebar.SubMenuTrigger>
            <Sidebar.SubList>
              <Sidebar.Item href="#x" active>
                X
              </Sidebar.Item>
            </Sidebar.SubList>
          </Sidebar.SubMenu>
        </Sidebar.List>
        <span id="more">Tim.</span>
      </Sidebar.Provider>,
    );
    await expect.element(trigger("Proyek")).toHaveAccessibleDescription("Tim. Berisi halaman ini");
  });

  test("on load, a fold over the current page scrolls to it at once, not smoothly", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollTo");
    await render(
      <Sidebar.Provider shortcut={false}>
        <Sidebar.Root style={{ blockSize: 160 }}>
          <Sidebar.Content>
            <Sidebar.List>
              {["a", "b", "c", "d", "e", "f"].map((n) => (
                <Sidebar.Item key={n} href={`#${n}`}>
                  {n}
                </Sidebar.Item>
              ))}
              <Sidebar.SubMenu>
                <Sidebar.SubMenuTrigger>Below</Sidebar.SubMenuTrigger>
                <Sidebar.SubList>
                  <Sidebar.Item href="#x" active>
                    X
                  </Sidebar.Item>
                </Sidebar.SubList>
              </Sidebar.SubMenu>
            </Sidebar.List>
          </Sidebar.Content>
        </Sidebar.Root>
      </Sidebar.Provider>,
    );
    await expect.poll(() => scroll.mock.calls.length).toBeGreaterThan(0);
    for (const [options] of scroll.mock.calls) {
      expect((options as unknown as ScrollToOptions).behavior).toBe("auto");
    }
    expect(q("[data-slot=sidebar-content]").scrollTop).toBeGreaterThan(0);
  });

  test("a link of the branch outside the panel holds the marker while it is folded", async () => {
    await commands.setReducedMotion("reduce");
    await render(
      <Sidebar.Provider shortcut={false}>
        <Sidebar.Root style={{ blockSize: 300 }}>
          <Sidebar.Content>
            <Sidebar.Indicator />
            <Sidebar.List>
              <Sidebar.SubMenu>
                <Sidebar.List style={{ padding: 0 }}>
                  <Sidebar.Item href="#projects">Projects</Sidebar.Item>
                </Sidebar.List>
                <Sidebar.SubList>
                  <Sidebar.Item href="#atlas" active>
                    Atlas
                  </Sidebar.Item>
                </Sidebar.SubList>
              </Sidebar.SubMenu>
            </Sidebar.List>
          </Sidebar.Content>
        </Sidebar.Root>
      </Sidebar.Provider>,
    );
    await expect.poll(off(() => link("Projects"))).toBeLessThan(0.6);
  });

  test("two levels deep, the marker rests on the outermost folded trigger", async () => {
    await commands.setReducedMotion("reduce");
    await render(<App active="#issues" />);
    await expect.poll(off(() => trigger("Projects"))).toBeLessThan(0.6);
    await userEvent.click(trigger("Projects"));
    await expect.poll(off(() => trigger("Beacon"))).toBeLessThan(0.6);
    await userEvent.click(trigger("Beacon"));
    await expect.poll(off(() => link("Issues"))).toBeLessThan(0.6);
  });

  test("the marker keeps to a row that a folding panel moves", async () => {
    root.style.setProperty("--ow-motion-scale", "10");
    await render(<App active="#after" sub={{ defaultOpen: true }} />);
    await expect.poll(off(() => link("Settings"))).toBeLessThan(0.6);
    const open = link("Settings").getBoundingClientRect().top;
    await userEvent.click(trigger("Projects"));
    await expect.poll(() => panel().getAnimations().length).toBeGreaterThan(0);
    for (const animation of panel().getAnimations()) {
      animation.pause();
      animation.currentTime = 300;
    }
    await expect.poll(off(() => link("Settings"))).toBeLessThan(0.6);
    const half = link("Settings").getBoundingClientRect().top;
    expect(half).toBeLessThan(open - 1);
    for (const animation of panel().getAnimations()) animation.finish();
    await expect.poll(() => panel().hidden).toBe(true);
    expect(link("Settings").getBoundingClientRect().top).toBeLessThan(half);
    await expect.poll(off(() => link("Settings"))).toBeLessThan(0.6);
  });

  test("nothing animates on first mount, folded or open", async () => {
    await render(<App active="#atlas" sub={{ defaultOpen: true }} />);
    await expect.poll(off(() => link("Atlas"))).toBeLessThan(0.6);
    expect(panel().getAnimations()).toHaveLength(0);
    expect(q("[data-slot=sidebar-chevron]").getAnimations({ subtree: true })).toHaveLength(0);
  });

  test("reduced motion: the height and the chevron do not move", async () => {
    await commands.setReducedMotion("reduce");
    await render(<App />);
    expect(getComputedStyle(panel()).transitionProperty).toBe("opacity");
    const stroke = q("[data-slot=sidebar-chevron] path");
    expect(getComputedStyle(stroke).transitionProperty).toBe("none");
  });

  test("an active item folded away does not scroll the list", async () => {
    await render(<App active="#issues" />);
    expect(q("[data-slot=sidebar-content]").scrollTop).toBe(0);
  });
});

describe("Sidebar actions", () => {
  test("they sit beside the link and the trigger, never inside", async () => {
    await render(<App />);
    for (const name of ["Mute inbox", "Projects options", "New project"]) {
      expect(action(name).closest("a, [data-slot=sidebar-sub-menu-trigger]")).toBeNull();
      expect(action(name).getAttribute("type")).toBe("button");
    }
    // The group is still named by the label alone.
    const group = q("[data-slot=sidebar-group]");
    const labelledby = group.getAttribute("aria-labelledby") as string;
    expect(document.getElementById(labelledby)?.textContent).toBe("Workspace");
    expect((await axeReport(document.body)).violations).toEqual([]);
  });

  test("shown on hover, keyboard focus and an open popup, hidden at rest", async () => {
    await render(<App />);
    await park();
    for (const name of ["Mute inbox", "Projects options", "New project"]) {
      expect(shown(name), name).toBe("0");
      expect(getComputedStyle(actionsOf(name)).pointerEvents).toBe("none");
    }
    await userEvent.hover(link("Inbox"));
    expect(shown("Mute inbox")).toBe("1");
    expect(shown("Projects options")).toBe("0");
    await userEvent.hover(q("[data-slot=sidebar-group-label]"));
    expect(shown("New project")).toBe("1");
    // A click leaves the focus on the row, and the actions go with the pointer.
    await userEvent.click(link("Inbox"));
    await park();
    expect(document.activeElement).toBe(link("Inbox"));
    expect(shown("Mute inbox")).toBe("0");
    // The keyboard's focus shows them: back to the group's action, then Tab to the row.
    await userEvent.tab({ shift: true });
    expect(shown("New project")).toBe("1");
    await userEvent.tab();
    expect(document.activeElement).toBe(link("Inbox"));
    expect(shown("Mute inbox")).toBe("1");
    await userEvent.tab();
    expect(document.activeElement).toBe(action("Mute inbox"));
    expect(shown("Mute inbox")).toBe("1");
    (document.activeElement as HTMLElement).blur();
    expect(shown("Mute inbox")).toBe("0");
    action("Mute inbox").setAttribute("data-popup-open", "");
    expect(shown("Mute inbox")).toBe("1");
  });

  test('showActions="always", and where there is no hover, they stay', async () => {
    await render(
      <Sidebar.Provider shortcut={false}>
        <Sidebar.Root>
          <Sidebar.List>
            <Sidebar.Item
              href="#a"
              showActions="always"
              actions={<Sidebar.ItemAction aria-label="Kept">+</Sidebar.ItemAction>}
            >
              A<Sidebar.ItemBadge>3</Sidebar.ItemBadge>
            </Sidebar.Item>
            <Sidebar.Item
              href="#b"
              actions={<Sidebar.ItemAction aria-label="Touch">+</Sidebar.ItemAction>}
            >
              B<Sidebar.ItemBadge>4</Sidebar.ItemBadge>
            </Sidebar.Item>
          </Sidebar.List>
        </Sidebar.Root>
      </Sidebar.Provider>,
    );
    await park();
    expect(shown("Kept")).toBe("1");
    expect(shown("Touch")).toBe("0");
    // No browser command turns hover off: the rule for it is made to match instead.
    const rules = [...document.styleSheets].flatMap((sheet) => {
      const find = (list: CSSRuleList): CSSMediaRule[] =>
        [...list].flatMap((rule) =>
          rule instanceof CSSMediaRule &&
          rule.conditionText === "(hover: none), (any-pointer: coarse)"
            ? [rule]
            : "cssRules" in rule
              ? find((rule as CSSGroupingRule).cssRules)
              : [],
        );
      return find(sheet.cssRules);
    });
    expect(rules.length).toBeGreaterThan(0);
    try {
      for (const rule of rules) rule.media.mediaText = "all";
      expect(shown("Touch")).toBe("1");
      // The badge stays, before the buttons.
      const badge = link("B").querySelector("[data-slot=sidebar-item-badge]") as HTMLElement;
      expect(getComputedStyle(badge).opacity).toBe("1");
      expect(badge.getBoundingClientRect().right).toBeLessThanOrEqual(
        action("Touch").getBoundingClientRect().left + 0.5,
      );
    } finally {
      for (const rule of rules) rule.media.mediaText = "(hover: none), (any-pointer: coarse)";
    }
  });

  test("an action does not navigate, move the marker, or close the drawer", async () => {
    await commands.setReducedMotion("reduce");
    const onAction = vi.fn();
    const onMobileOpenChange = vi.fn();
    await render(
      <Sidebar.Provider
        shortcut={false}
        mobileQuery="all"
        defaultMobileOpen
        onMobileOpenChange={onMobileOpenChange}
      >
        <Nav active="#after" onAction={onAction} />
      </Sidebar.Provider>,
    );
    await expect.poll(off(() => link("Settings"))).toBeLessThan(0.6);
    const hash = window.location.hash;
    await userEvent.hover(link("Inbox"));
    await userEvent.click(action("Mute inbox"));
    expect(onAction).toHaveBeenCalledTimes(1);
    await userEvent.hover(trigger("Projects"));
    await userEvent.click(action("Projects options"));
    await expect.poll(() => q("[role=menu]")).not.toBeNull();
    expect(action("Projects options").getAttribute("aria-expanded")).toBe("true");
    // The menu is open and the pointer is on it: the actions stay.
    await userEvent.hover(q("[role=menuitem]"));
    expect(shown("Projects options")).toBe("1");
    await userEvent.click(q("[role=menuitem]"));
    expect(window.location.hash).toBe(hash);
    expect(onMobileOpenChange).not.toHaveBeenCalled();
    expect(trigger("Projects").getAttribute("aria-expanded")).toBe("false");
    expect(off(() => link("Settings"))()).toBeLessThan(0.6);
  });

  test("the highlight stays on the row while the pointer is on its action", async () => {
    await render(<App />);
    await userEvent.hover(link("Inbox"));
    const row = link("Inbox").parentElement as HTMLElement;
    await expect.poll(() => row.hasAttribute("data-glide-active")).toBe(true);
    await userEvent.hover(action("Mute inbox"));
    expect(row.hasAttribute("data-glide-active")).toBe(true);
    await userEvent.hover(trigger("Projects"));
    await expect
      .poll(() => trigger("Projects").parentElement?.hasAttribute("data-glide-active"))
      .toBe(true);
  });

  test("a click beside a row with actions goes to its link or trigger", async () => {
    await render(<App />);
    const clicked = vi.fn((event: Event) => event.preventDefault());
    link("Inbox").addEventListener("click", clicked);
    const content = q("[data-slot=sidebar-content]");
    const beside = async (row: HTMLElement) => {
      await userEvent.hover(row);
      const r = row.getBoundingClientRect();
      const c = content.getBoundingClientRect();
      const position = { x: 4, y: r.top + r.height / 2 - c.top };
      expect(document.elementFromPoint(c.left + 4, c.top + position.y)).toBe(content);
      await userEvent.click(content, { position });
    };
    await beside(link("Inbox"));
    expect(clicked).toHaveBeenCalledTimes(1);
    await beside(trigger("Projects"));
    await expect.poll(() => panel().hidden).toBe(false);
  });

  test("the plain trigger takes the highlight itself", async () => {
    await render(<App sub={{ defaultOpen: true }} />);
    await userEvent.hover(trigger("Beacon"));
    await expect.poll(() => trigger("Beacon").hasAttribute("data-glide-active")).toBe(true);
    await userEvent.hover(link("Atlas"));
    await expect.poll(() => link("Atlas").hasAttribute("data-glide-active")).toBe(true);
  });
});

describe("The new parts", () => {
  test("take a ref, a className and props, and carry data-slot", async () => {
    const sub = createRef<HTMLLIElement>();
    const list = createRef<HTMLDivElement>();
    const button = createRef<HTMLButtonElement>();
    const act = createRef<HTMLButtonElement>();
    await render(
      <Sidebar.Provider>
        <Sidebar.List>
          <Sidebar.SubMenu ref={sub} className="one" defaultOpen>
            <Sidebar.SubMenuTrigger
              ref={button}
              className="two"
              icon={<span data-testid="icon">v</span>}
              actions={
                <Sidebar.ItemAction ref={act} className="three" aria-label="Add">
                  +
                </Sidebar.ItemAction>
              }
            >
              P
            </Sidebar.SubMenuTrigger>
            <Sidebar.SubList ref={list} className="four">
              <Sidebar.Item href="#x">X</Sidebar.Item>
            </Sidebar.SubList>
          </Sidebar.SubMenu>
          <Sidebar.SubMenu>
            <Sidebar.SubMenuTrigger icon={null} disabled>
              Q
            </Sidebar.SubMenuTrigger>
          </Sidebar.SubMenu>
        </Sidebar.List>
      </Sidebar.Provider>,
    );
    expect(sub.current?.dataset.slot).toBe("sidebar-sub-menu");
    expect(sub.current?.classList.contains("one")).toBe(true);
    expect(button.current?.dataset.slot).toBe("sidebar-sub-menu-trigger");
    expect(button.current?.classList.contains("two")).toBe(true);
    expect(act.current?.dataset.slot).toBe("sidebar-item-action");
    expect(act.current?.classList.contains("three")).toBe(true);
    expect(list.current?.dataset.slot).toBe("sidebar-sub-list");
    expect(list.current?.classList.contains("four")).toBe(true);
    // What draws the indent and the guide is what takes them.
    expect(getComputedStyle(list.current as Element).borderInlineStartWidth).toBe("1px");
    expect(sub.current?.tagName).toBe("LI");
    expect(q("[data-testid=icon]")).not.toBeNull();
    const off = trigger("Q");
    expect(off.querySelector("[data-slot=sidebar-chevron]")).toBeNull();
    expect(off.hasAttribute("data-disabled")).toBe(true);
  });

  test("ItemAction with render takes no type of ours", async () => {
    await render(<Sidebar.ItemAction aria-label="Open" render={<a href="#o" />} />);
    expect(action("Open").hasAttribute("type")).toBe(false);
  });

  test("adding actions to a GroupLabel keeps its element", async () => {
    function Toggle() {
      const [on, setOn] = useState(false);
      return (
        <>
          <button type="button" data-testid="add" onClick={() => setOn(true)}>
            add
          </button>
          <Sidebar.Provider shortcut={false}>
            <Sidebar.Group>
              <Sidebar.GroupLabel
                actions={on ? <Sidebar.ItemAction aria-label="More">+</Sidebar.ItemAction> : null}
              >
                Label
              </Sidebar.GroupLabel>
            </Sidebar.Group>
          </Sidebar.Provider>
        </>
      );
    }
    await render(<Toggle />);
    const was = q("[data-slot=sidebar-group-label]");
    q("[data-testid=add]").click();
    await expect.poll(() => action("More")).not.toBeNull();
    expect(q("[data-slot=sidebar-group-label]")).toBe(was);
  });

  test("render on the server without warnings, with the folded items in the page", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToString(<App active="#atlas" />);
    expect(html).toContain("Atlas");
    expect(html).toContain("hidden");
    expect(error).not.toHaveBeenCalled();
  });
});
