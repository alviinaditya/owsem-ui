import type { ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { LumenRailNav } from "./index";

function Nav({ current = "explore" }: { current?: string }) {
  const link = (id: string, label: string, extra: { disabled?: boolean } = {}) => (
    <LumenRailNav.Node>
      <LumenRailNav.Link href={`#${id}`} current={current === id} {...extra}>
        {label}
      </LumenRailNav.Link>
    </LumenRailNav.Node>
  );
  return (
    <LumenRailNav.Root aria-label="App" style={{ inlineSize: 280 }}>
      <LumenRailNav.Group>
        <LumenRailNav.GroupLabel>Overview</LumenRailNav.GroupLabel>
        <LumenRailNav.List>
          {link("dashboard", "Dashboard")}
          {link("explore", "Explore")}
          {link("templates", "Templates", { disabled: true })}
        </LumenRailNav.List>
      </LumenRailNav.Group>
      <LumenRailNav.Group>
        <LumenRailNav.GroupLabel>Projects</LumenRailNav.GroupLabel>
        <LumenRailNav.List>
          {link("tokens", "Tokens")}
          {link("settings", "Settings")}
        </LumenRailNav.List>
      </LumenRailNav.Group>
    </LumenRailNav.Root>
  );
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const nav = screen.container.querySelector<HTMLElement>("nav");
  const tree = screen.container.querySelector<HTMLElement>(".ow-lumen-rail-nav__tree");
  if (!nav || !tree) throw new Error("not mounted");
  const link = (name: string) => {
    const el = [...tree.querySelectorAll<HTMLElement>(".ow-lumen-rail-nav__link")].find(
      (r) => r.textContent === name,
    );
    if (!el) throw new Error(`no link ${name}`);
    return el;
  };
  return { screen, nav, tree, link };
}

/** The light's y in the tree, and a row's middle, to compare where the light is. */
const lightY = (tree: HTMLElement) => {
  const g = tree.querySelector(".ow-lumen-rail-nav__rail-core")?.parentElement;
  return Number(/translate\([\d.-]+ ([\d.-]+)\)/.exec(g?.getAttribute("transform") ?? "")?.[1]);
};
const middle = (tree: HTMLElement, row: HTMLElement) => {
  const r = row.getBoundingClientRect();
  return r.top + r.height / 2 - tree.getBoundingClientRect().top;
};
const press = (key: string) =>
  document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

describe("Lumen Rail Nav", () => {
  test("renders a labelled nav of labelled groups of links", async () => {
    const { nav, link } = await mount(<Nav />);
    expect(nav.getAttribute("aria-label")).toBe("App");
    const group = nav.querySelector<HTMLElement>('[role="group"]');
    const label = document.getElementById(group?.getAttribute("aria-labelledby") ?? "");
    expect(label?.textContent).toBe("Overview");
    expect(link("Explore").getAttribute("aria-current")).toBe("page");
    expect(link("Explore").hasAttribute("data-current")).toBe(true);
    expect(link("Templates").getAttribute("aria-disabled")).toBe("true");
    expect(nav.querySelector("[data-slot=lumen-rail-nav-layer]")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  test("puts the light on the current link, with a stop per group and link", async () => {
    const { tree, link } = await mount(<Nav />);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    expect(tree.querySelectorAll(".ow-lumen-rail-nav__rail-node").length).toBe(7);
    expect(tree.querySelectorAll(".ow-lumen-rail-nav__rail-node[data-group]").length).toBe(2);
    // The light sits on the current stop, and only it is lit.
    expect(tree.querySelectorAll(".ow-lumen-rail-nav__rail-node[data-lit]").length).toBe(1);
    // The first draw is simply there: nothing fades in.
    const fading = tree
      .getAnimations({ subtree: true })
      .filter((a): a is CSSTransition => a instanceof CSSTransition);
    expect(fading).toEqual([]);
  });

  test("the rail bends between the outer and the inner rail at each group", async () => {
    const { tree, link } = await mount(<Nav current="settings" />);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Settings")), 0);
    const d = tree.querySelector(".ow-lumen-rail-nav__rail-base")?.getAttribute("d") ?? "";
    // Into a group's links, out of them, and into the next group's.
    expect(d.match(/C/g)?.length).toBe(3);
  });

  test("travels to a new current link, glinting what it passes, and lands with a flare", async () => {
    const { screen, tree, link } = await mount(<Nav />);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    screen.rerender(<Nav current="settings" />);
    const to = middle(tree, link("Settings"));
    const from = middle(tree, link("Explore"));
    // Mid-way the light is between the links, with the rAF loop running.
    await expect.poll(() => lightY(tree)).toBeGreaterThan(from + 4);
    expect(lightY(tree)).toBeLessThan(to);
    await expect.poll(() => lightY(tree), { timeout: 3000 }).toBeCloseTo(to, 0);
    await expect
      .poll(() => tree.querySelector(".ow-lumen-rail-nav__flare")?.hasAttribute("data-on"))
      .toBe(false);
    await expect.poll(() => link("Settings").hasAttribute("data-current")).toBe(true);
  });

  test("a link that becomes current when none was appears where it is", async () => {
    const { screen, tree, link } = await mount(<Nav current="none" />);
    expect(tree.querySelector(".ow-lumen-rail-nav__rail-active")?.hasAttribute("data-on")).toBe(
      false,
    );
    screen.rerender(<Nav current="tokens" />);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Tokens")), 0);
    expect(tree.querySelector(".ow-lumen-rail-nav__rail-active")?.hasAttribute("data-on")).toBe(
      true,
    );
  });

  test("arrow keys walk the links, skip a disabled one, and Home and End go to the ends", async () => {
    const { link } = await mount(<Nav />);
    link("Dashboard").focus();
    press("ArrowDown");
    expect(document.activeElement).toBe(link("Explore"));
    // Templates is disabled: Down goes past it, across the group's label.
    press("ArrowDown");
    expect(document.activeElement).toBe(link("Tokens"));
    press("ArrowUp");
    expect(document.activeElement).toBe(link("Explore"));
    press("End");
    expect(document.activeElement).toBe(link("Settings"));
    press("Home");
    expect(document.activeElement).toBe(link("Dashboard"));
  });

  test("a disabled link neither navigates nor runs its click handler", async () => {
    let clicks = 0;
    const screen = await render(
      <LumenRailNav.Root aria-label="App">
        <LumenRailNav.Group>
          <LumenRailNav.GroupLabel>Overview</LumenRailNav.GroupLabel>
          <LumenRailNav.List>
            <LumenRailNav.Node>
              <LumenRailNav.Link href="#x" disabled onClick={() => clicks++}>
                Templates
              </LumenRailNav.Link>
            </LumenRailNav.Node>
          </LumenRailNav.List>
        </LumenRailNav.Group>
      </LumenRailNav.Root>,
    );
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    screen.container.querySelector("a")?.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(clicks).toBe(0);
  });

  test("hover lights the nearest link with Glide, and warms its stop", async () => {
    const { tree, link } = await mount(<Nav />);
    const r = link("Tokens").getBoundingClientRect();
    tree.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerType: "mouse",
        clientX: r.left + 20,
        clientY: r.top + 10,
      }),
    );
    expect(link("Tokens").hasAttribute("data-glide-active")).toBe(true);
    await expect
      .poll(() => tree.querySelectorAll(".ow-lumen-rail-nav__rail-node[data-hot]").length)
      .toBe(1);
  });

  test("swaps the link element with render", async () => {
    const screen = await render(
      <LumenRailNav.Root aria-label="App">
        <LumenRailNav.Group>
          <LumenRailNav.GroupLabel>Overview</LumenRailNav.GroupLabel>
          <LumenRailNav.List>
            <LumenRailNav.Node>
              <LumenRailNav.Link render={<a data-router="" href="#x" />} current>
                Routed
              </LumenRailNav.Link>
            </LumenRailNav.Node>
          </LumenRailNav.List>
        </LumenRailNav.Group>
      </LumenRailNav.Root>,
    );
    const link = screen.container.querySelector("[data-router]");
    expect(link?.getAttribute("aria-current")).toBe("page");
    expect(link?.classList.contains("ow-lumen-rail-nav__link")).toBe(true);
  });

  test("until the script has drawn the rail, CSS draws its resting shape in the same place", async () => {
    const { tree, link } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    expect(getComputedStyle(link("Dashboard"), "::after").content).toBe("none");
    const dots = [...tree.querySelectorAll(".ow-lumen-rail-nav__rail-node")].map((n) => {
      const at = /translate\(([\d.-]+) ([\d.-]+)\)/.exec(n.getAttribute("transform") ?? "");
      return { x: Number(at?.[1]), y: Number(at?.[2]) };
    });
    // As before hydration, when only the server's HTML and the CSS are there.
    tree.removeAttribute("data-rail");
    const box = tree.getBoundingClientRect();
    const stops = [...tree.querySelectorAll<HTMLElement>("[data-slot$='group-label'], a")];
    expect(stops.length).toBe(dots.length);
    for (const [i, el] of stops.entries()) {
      const pseudo = getComputedStyle(el, "::after");
      expect(pseudo.content, el.textContent ?? "").not.toBe("none");
      const r = el.getBoundingClientRect();
      const x = r.left + Number.parseFloat(pseudo.left) + Number.parseFloat(pseudo.width) / 2;
      expect(x - box.left, el.textContent ?? "").toBeCloseTo(dots[i]?.x ?? 0, 0);
    }
  });

  test("does not travel under reduced motion: the light fades out and in (FR-20)", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { screen, tree, link } = await mount(<Nav />);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    const active = tree.querySelector(".ow-lumen-rail-nav__rail-active");
    screen.rerender(<Nav current="settings" />);
    // It never passes between the links: out at the old one, then in at the new one.
    await expect.poll(() => active?.hasAttribute("data-on"), { interval: 5 }).toBe(false);
    expect(lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    await expect.poll(() => active?.hasAttribute("data-on")).toBe(true);
    expect(lightY(tree)).toBeCloseTo(middle(tree, link("Settings")), 0);
    expect(tree.querySelector("canvas")?.hasAttribute("data-on")).toBe(false);
  });

  test("with --ow-glow 0 the point is there and no light is", async () => {
    const { nav, tree } = await mount(<Nav />);
    nav.style.setProperty("--ow-glow", "0");
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    for (const name of ["lit", "halo", "bloom"]) {
      const part = tree.querySelector(`.ow-lumen-rail-nav__rail-${name}`);
      expect(part && getComputedStyle(part).opacity, name).toBe("0");
    }
    const core = tree.querySelector(".ow-lumen-rail-nav__rail-core");
    expect(core && getComputedStyle(core).fill).not.toBe("none");
  });

  test("draws the rail in system colors, with no light, in forced colors (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { tree } = await mount(<Nav />);
    await commands.setForcedColors("active");
    const probe = document.createElement("span");
    probe.style.cssText = "forced-color-adjust: none; color: Highlight";
    document.body.append(probe);
    onTestFinished(() => probe.remove());
    const core = tree.querySelector(".ow-lumen-rail-nav__rail-core");
    expect(core && getComputedStyle(core).fill).toBe(getComputedStyle(probe).color);
    for (const name of ["lit", "halo", "bloom", "glint"]) {
      const part = tree.querySelector(`.ow-lumen-rail-nav__rail-${name}`);
      expect(part && getComputedStyle(part).display, name).toBe("none");
    }
    const current = tree.querySelector(".ow-lumen-rail-nav__link[data-current]");
    expect(current && getComputedStyle(current).textDecorationLine).toBe("underline");
  });

  test("mirrors the rail for right-to-left text (FR-16)", async () => {
    const screen = await render(
      <div dir="rtl">
        <Nav />
      </div>,
    );
    const layer = screen.container.querySelector(".ow-lumen-rail-nav__layer");
    expect(layer && getComputedStyle(layer).scale).toBe("-1 1");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete document.documentElement.dataset.theme;
    });
    const { screen, tree, link } = await mount(<Nav />);
    await expect.poll(() => tree.querySelectorAll(".ow-lumen-rail-nav__rail-node").length).toBe(7);
    // The rail draws only in the indent left of each row, never behind its text.
    const dots = [...tree.querySelectorAll(".ow-lumen-rail-nav__rail-node")].map((d) =>
      d.getBoundingClientRect(),
    );
    for (const name of ["Dashboard", "Tokens"]) {
      const r = link(name).getBoundingClientRect();
      const dot = dots.find((d) => Math.abs(d.top + d.height / 2 - (r.top + r.height / 2)) < 1);
      expect(dot?.right).toBeLessThan(r.left);
    }
    const layer = tree.querySelector<HTMLElement>(".ow-lumen-rail-nav__layer");
    if (layer) layer.style.display = "none";
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      await settle();
      const current = link("Explore");
      const page = getComputedStyle(document.body).backgroundColor;
      expect(
        contrast(composite(page, getComputedStyle(current).color), composite(page)),
      ).toBeGreaterThanOrEqual(4.5);
      expect((await axeReport(screen.container)).violations).toEqual([]);
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    const { screen } = await mount(<Nav />);
    screen.rerender(<Nav current="tokens" />);
    await settle({ maxMs: 4000 });
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const { nav } = await mount(
    <LumenRailNav.Root aria-label="App">
      <LumenRailNav.Group>
        <LumenRailNav.GroupLabel>Overview</LumenRailNav.GroupLabel>
        <LumenRailNav.List>
          <LumenRailNav.Node>
            <LumenRailNav.Link href="#a">
              <LumenRailNav.Icon />A
            </LumenRailNav.Link>
          </LumenRailNav.Node>
        </LumenRailNav.List>
      </LumenRailNav.Group>
    </LumenRailNav.Root>,
  );
  const slots = [
    ...new Set([...nav.querySelectorAll("[data-slot]")].map((el) => el.getAttribute("data-slot"))),
  ];
  expect([nav.dataset.slot, ...slots]).toEqual([
    "lumen-rail-nav",
    "lumen-rail-nav-tree",
    "glide",
    "lumen-rail-nav-layer",
    "lumen-rail-nav-rail",
    "lumen-rail-nav-sparks",
    "lumen-rail-nav-flare",
    "lumen-rail-nav-group",
    "lumen-rail-nav-group-label",
    "lumen-rail-nav-list",
    "lumen-rail-nav-node",
    "lumen-rail-nav-link",
    "lumen-rail-nav-icon",
  ]);
});

test("the rail and the arrow keys survive another data-slot on groups, labels, and lists", async () => {
  const { tree, link } = await mount(
    <LumenRailNav.Root aria-label="App">
      <LumenRailNav.Group data-slot="mine">
        <LumenRailNav.GroupLabel data-slot="mine">Overview</LumenRailNav.GroupLabel>
        <LumenRailNav.List data-slot="mine">
          <LumenRailNav.Node data-slot="mine">
            <LumenRailNav.Link data-slot="mine" href="#a" current>
              A
            </LumenRailNav.Link>
          </LumenRailNav.Node>
          <LumenRailNav.Node>
            <LumenRailNav.Link href="#b">B</LumenRailNav.Link>
          </LumenRailNav.Node>
        </LumenRailNav.List>
      </LumenRailNav.Group>
    </LumenRailNav.Root>,
  );
  expect(link("A").dataset.slot).toBe("lumen-rail-nav-link");
  expect(tree.querySelector("[data-slot='lumen-rail-nav-group-label']")?.textContent).toBe(
    "Overview",
  );
  await expect.poll(() => tree.querySelectorAll(".ow-lumen-rail-nav__rail-node").length).toBe(3);
  link("A").focus();
  press("ArrowDown");
  expect(document.activeElement).toBe(link("B"));
});
