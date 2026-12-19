import type { CSSProperties, ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { LumenRailNav } from "./index";

function Nav({
  current = "explore",
  motes,
  style,
}: {
  current?: string;
  motes?: boolean;
  style?: CSSProperties;
}) {
  const link = (id: string, label: string, extra: { disabled?: boolean } = {}) => (
    <LumenRailNav.Node>
      <LumenRailNav.Link href={`#${id}`} current={current === id} {...extra}>
        {label}
      </LumenRailNav.Link>
    </LumenRailNav.Node>
  );
  return (
    <LumenRailNav.Root aria-label="App" motes={motes} style={{ inlineSize: 280, ...style }}>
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
      await settle({ ignore: MOTION });
      const current = link("Explore");
      const page = getComputedStyle(document.body).backgroundColor;
      expect(
        contrast(composite(page, getComputedStyle(current).color), composite(page)),
      ).toBeGreaterThanOrEqual(4.5);
      expect((await axeReport(screen.container)).violations).toEqual([]);
    }
  });

  test("runs no rAF at rest, and only the motes and the halo animate", async () => {
    const { screen, tree } = await mount(<Nav />);
    screen.rerender(<Nav current="tokens" />);
    await expect.poll(() => tree.hasAttribute("data-idle"), { timeout: 5000 }).toBe(true);
    await settle({ maxMs: 4000, ignore: MOTION });
    const idle = await measureIdle();
    expect(idle.rafCalls).toBe(0);
    expect(idle.runningAnimations.sort()).toEqual(MOTION);
  });
});

/** The only animations at rest: three motes rising, and the halo breathing. */
const MOTION = ["ow-lumen-rail-nav-breathe", "ow-lumen-rail-nav-rise"];

const animating = (tree: HTMLElement) =>
  tree
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof CSSAnimation && a.playState === "running")
    .map((a) => (a as CSSAnimation).animationName);

describe("Lumen Rail Nav: the slab and the flare", () => {
  const parts = (tree: HTMLElement) => ({
    slab: tree.querySelector(".ow-lumen-rail-nav__slab") as HTMLElement,
    active: tree.querySelector(".ow-lumen-rail-nav__rail-active") as HTMLElement,
    flare: tree.querySelector(".ow-lumen-rail-nav__flare") as HTMLElement,
  });
  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  const center = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  };

  test("sits on the current row at rest, with the row's box, in a wash of the accent", async () => {
    const { tree, link } = await mount(<Nav />);
    const { slab } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    const row = link("Explore").getBoundingClientRect();
    const box = slab.getBoundingClientRect();
    expect(box.top).toBeCloseTo(row.top, 1);
    expect(box.height).toBeCloseTo(row.height, 1);
    expect(box.left).toBeCloseTo(row.left, 1);
    expect(box.width).toBeCloseTo(row.width, 1);
    expect(getComputedStyle(slab).opacity).toBe("1");
    expect(getComputedStyle(slab).borderTopLeftRadius).toBe(
      getComputedStyle(link("Explore")).borderTopLeftRadius,
    );
    // The wash is strongest at the start of the row and gone at the end.
    const alphas = [...getComputedStyle(slab).backgroundImage.matchAll(/\/ ([\d.]+)\)/g)].map((m) =>
      Number(m[1]),
    );
    expect(alphas[0]).toBeGreaterThan(alphas[1] ?? 1);
    expect(alphas[0]).toBeGreaterThan(0.1);
  });

  test("is there at --ow-glow 0, plainer, and stronger with the glow", async () => {
    const alpha = async (glow: string) => {
      const { tree, nav } = await mount(<Nav style={{ "--ow-glow": glow } as CSSProperties} />);
      await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
      const slab = parts(tree).slab;
      expect(nav).toBeTruthy();
      expect(getComputedStyle(slab).opacity).toBe("1");
      return Number(/\/ ([\d.]+)\)/.exec(getComputedStyle(slab).backgroundImage)?.[1]);
    };
    const off = await alpha("0");
    const full = await alpha("1");
    expect(off).toBeGreaterThan(0.05);
    expect(full).toBeGreaterThan(off);
  });

  test("shows on the current row before the script has run, in the same place", async () => {
    const { tree, link } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    const { slab } = parts(tree);
    const after = slab.getBoundingClientRect();
    tree.removeAttribute("data-rail");
    const wash = getComputedStyle(link("Explore"), "::before");
    expect(wash.content).not.toBe("none");
    expect(wash.backgroundImage).toBe(getComputedStyle(slab).backgroundImage);
    const row = link("Explore").getBoundingClientRect();
    expect(row.top).toBeCloseTo(after.top, 1);
    expect(row.height).toBeCloseTo(after.height, 1);
    expect(Number.parseFloat(wash.width)).toBeCloseTo(after.width, 1);
    // Only the current row has it.
    expect(getComputedStyle(link("Tokens"), "::before").content).toBe("none");
  });

  test("shows on every frame, and moves with the light, as the current link changes five times quickly and wraps", async () => {
    const { screen, tree, link } = await mount(<Nav current="dashboard" />);
    const { slab, active } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Dashboard")), 0);
    const steps = ["tokens", "settings", "explore", "settings", "dashboard"];
    const bad: string[] = [];
    let frames = 0;
    const look = () => {
      frames++;
      const state = `${frames}: slab ${getComputedStyle(slab).opacity} on ${slab.hasAttribute("data-on")}, light ${getComputedStyle(active).opacity}`;
      if (getComputedStyle(slab).opacity !== "1" || getComputedStyle(active).opacity !== "1") {
        bad.push(state);
      }
      const treeTop = tree.getBoundingClientRect().top;
      const gap = Math.abs(center(slab) - (treeTop + lightY(tree)));
      if (gap > 1.5) bad.push(`${state}: slab ${gap.toFixed(1)}px from the light`);
    };
    for (const [i, step] of steps.entries()) {
      screen.rerender(<Nav current={step} />);
      // A change every few frames, before the last one has landed.
      for (let n = 0; n < 4 + i; n++) {
        await frame();
        look();
      }
    }
    const last = middle(tree, link("Dashboard"));
    for (let n = 0; n < 900 && Math.abs(lightY(tree) - last) > 0.3; n++) {
      await frame();
      look();
    }
    expect(bad).toEqual([]);
    expect(frames).toBeGreaterThan(30);
  });

  test("a new flare replaces the running one: a stale finish never hides it, and stepping flares only where the light lands", async () => {
    const { screen, tree, link } = await mount(<Nav current="dashboard" />);
    const { flare } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Dashboard")), 0);
    screen.rerender(<Nav current="tokens" />);
    await expect.poll(() => flare.hasAttribute("data-on"), { timeout: 4000 }).toBe(true);
    const firstFlare = flare.getAnimations()[0];
    // The light has landed and its flare plays; step on at once.
    screen.rerender(<Nav current="settings" />);
    // The first flare is not left playing on the row the light left: it ends within a moment.
    await expect.poll(() => firstFlare?.playState).toBe("finished");
    const row = () => link("Settings").getBoundingClientRect();
    await expect.poll(() => flare.hasAttribute("data-on"), { timeout: 4000 }).toBe(true);
    // From here its own animation runs to the end: on whenever it plays, and on the row it landed on.
    const own = flare.getAnimations().at(-1);
    expect(own).not.toBe(firstFlare);
    const hidden: number[] = [];
    while (own && own.playState === "running") {
      if (!flare.hasAttribute("data-on")) hidden.push(own.currentTime as number);
      await frame();
    }
    expect(hidden).toEqual([]);
    expect(flare.hasAttribute("data-on")).toBe(false);
    expect(row().height).toBeGreaterThan(0);
  });

  test("a flare sits on its row after the nav has moved without resizing, as in a scrolled page", async () => {
    const at = (top: number, current: string) => (
      <div style={{ paddingBlockStart: top }}>
        <Nav current={current} />
      </div>
    );
    const { screen, tree, link } = await mount(at(0, "dashboard"));
    const { flare } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Dashboard")), 0);
    await screen.rerender(at(66, "dashboard"));
    await screen.rerender(at(66, "tokens"));
    await expect.poll(() => flare.hasAttribute("data-on"), { timeout: 4000 }).toBe(true);
    const row = link("Tokens").getBoundingClientRect();
    const box = flare.getBoundingClientRect();
    expect(Math.abs(box.top - row.top)).toBeLessThan(1);
    expect(Math.abs(box.left - row.left)).toBeLessThan(1);
  });

  test("follows its row when the rows resize or move with no new current link", async () => {
    const { screen, tree, link } = await mount(<Nav current="tokens" />);
    const { slab } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Tokens")), 0);
    const same = () => {
      const box = slab.getBoundingClientRect();
      return [box.top, box.height, box.left, box.width].map((n) => Math.round(n));
    };
    const rowBox = () => {
      const row = link("Tokens").getBoundingClientRect();
      return [row.top, row.height, row.left, row.width].map((n) => Math.round(n));
    };
    // The nav narrows until the labels wrap, and the type grows: every row moves or resizes.
    await screen.rerender(<Nav current="tokens" style={{ inlineSize: 90, fontSize: 20 }} />);
    await expect.poll(same).toEqual(rowBox());
    const wide = rowBox();
    expect(wide[1]).toBeGreaterThan(0);
    await screen.rerender(<Nav current="tokens" />);
    await expect.poll(same).toEqual(rowBox());
  });

  test("under reduced motion the light and the slab fade out and in together, never both gone for long (FR-20)", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { screen, tree, link } = await mount(<Nav />);
    const { slab, active } = parts(tree);
    await expect.poll(() => lightY(tree)).toBeCloseTo(middle(tree, link("Explore")), 0);
    screen.rerender(<Nav current="settings" />);
    await expect.poll(() => slab.hasAttribute("data-on"), { interval: 5 }).toBe(false);
    expect(active.hasAttribute("data-on")).toBe(false);
    // The slab is still at the old row while it fades out.
    expect(center(slab)).toBeCloseTo(center(link("Explore")), 0);
    await expect.poll(() => slab.hasAttribute("data-on")).toBe(true);
    expect(active.hasAttribute("data-on")).toBe(true);
    expect(center(slab)).toBeCloseTo(center(link("Settings")), 0);
    await expect.poll(() => getComputedStyle(slab).opacity).toBe("1");
  });

  test("has a wash of the accent on a row of any height, and the text stays readable (AA)", async () => {
    const { screen, tree } = await mount(
      <div style={{ inlineSize: 140 }}>
        <Nav />
      </div>,
    );
    const { slab } = parts(tree);
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      onTestFinished(() => {
        delete document.documentElement.dataset.theme;
      });
      // The text color settles on its transition to the theme's.
      const ratio = () => {
        const current = tree.querySelector(".ow-lumen-rail-nav__link[data-current]") as HTMLElement;
        const page = getComputedStyle(document.body).backgroundColor;
        // The strongest of the wash, over the page, under the text.
        const start =
          /to right, ([a-z]+\([^()]*\))/.exec(getComputedStyle(slab).backgroundImage)?.[1] ?? "";
        const probe = document.createElement("span");
        probe.style.backgroundColor = start;
        document.body.append(probe);
        const wash = composite(page, getComputedStyle(probe).backgroundColor);
        probe.remove();
        return contrast(composite(`rgb(${wash.join(" ")})`, getComputedStyle(current).color), wash);
      };
      await expect.poll(ratio, { message: theme }).toBeGreaterThanOrEqual(4.5);
    }
    expect(screen).toBeTruthy();
  });
});

describe("Lumen Rail Nav: the motes", () => {
  test("rise from the dot while the light rests: three motes and a breathing halo", async () => {
    const { tree } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
    const names = animating(tree);
    expect(names.filter((name) => name === "ow-lumen-rail-nav-rise")).toHaveLength(3);
    expect(names.filter((name) => name === "ow-lumen-rail-nav-breathe")).toHaveLength(1);
    // Only transform and opacity, so nothing runs in script.
    const motes = [...tree.querySelectorAll<SVGElement>(".ow-lumen-rail-nav__rail-mote")];
    expect(motes).toHaveLength(3);
    for (const mote of motes) {
      expect(getComputedStyle(mote).willChange).toContain("transform");
      expect(mote.getAttribute("r")).toBe("1");
    }
  });

  test("stop while the light travels, and start again when it rests", async () => {
    const { screen, tree, link } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
    screen.rerender(<Nav current="settings" />);
    await expect.poll(() => tree.hasAttribute("data-idle"), { interval: 5 }).toBe(false);
    expect(animating(tree)).toEqual([]);
    await expect.poll(() => tree.hasAttribute("data-idle"), { timeout: 5000 }).toBe(true);
    expect(lightY(tree)).toBeCloseTo(middle(tree, link("Settings")), 0);
  });

  test("motes={false} keeps the dot still", async () => {
    const { tree } = await mount(<Nav motes={false} />);
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    await settle({ maxMs: 4000 });
    expect(tree.hasAttribute("data-idle")).toBe(false);
    expect(await measureIdle(800)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("do not run at --ow-glow 0 or --ow-motion-scale 0", async () => {
    for (const style of [{ "--ow-glow": "0" }, { "--ow-motion-scale": "0" }]) {
      const { tree } = await mount(<Nav style={style as CSSProperties} />);
      await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
      await settle({ maxMs: 4000 });
      expect(tree.hasAttribute("data-idle"), JSON.stringify(style)).toBe(false);
      expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
    }
  });

  test("follow the options changing while mounted", async () => {
    const { screen, tree } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
    screen.rerender(<Nav motes={false} />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(false);
    screen.rerender(<Nav style={{ "--ow-glow": "0" } as CSSProperties} />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(false);
    screen.rerender(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
  });

  test("do not run under reduced motion (FR-20) or in forced colors (DP-8)", async () => {
    onTestFinished(async () => {
      await commands.setReducedMotion("no-preference");
      await commands.setForcedColors("none");
    });
    const { tree } = await mount(<Nav />);
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
    await commands.setReducedMotion("reduce");
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(false);
    expect(animating(tree)).toEqual([]);
    await commands.setReducedMotion("no-preference");
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
    await commands.setForcedColors("active");
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(false);
    expect(animating(tree)).toEqual([]);
  });

  test("do not run while the nav is off screen", async () => {
    const { tree } = await mount(
      <div style={{ blockSize: 4000 }}>
        <div style={{ marginBlockStart: 3000 }}>
          <Nav />
        </div>
      </div>,
    );
    await expect.poll(() => tree.hasAttribute("data-rail")).toBe(true);
    await settle({ maxMs: 4000 });
    expect(tree.hasAttribute("data-idle")).toBe(false);
    expect(animating(tree)).toEqual([]);
    tree.scrollIntoView();
    await expect.poll(() => tree.hasAttribute("data-idle")).toBe(true);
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
    "lumen-rail-nav-slab",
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
