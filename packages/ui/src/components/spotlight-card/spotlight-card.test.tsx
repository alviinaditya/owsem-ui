import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast, resolvedColor } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { SpotlightCard } from "./index";

function Card({ id, label = "Card" }: { id: string; label?: string }) {
  return (
    <SpotlightCard.Root data-testid={id} style={{ inlineSize: 200, blockSize: 100 }}>
      <h3 style={{ margin: 0 }}>{label}</h3>
      <p style={{ margin: 0 }}>Text</p>
    </SpotlightCard.Root>
  );
}

const grid = (
  <SpotlightCard.Group
    data-testid="group"
    style={{ display: "grid", gridTemplateColumns: "200px 200px", gap: 24 }}
  >
    <Card id="a" label="A" />
    <Card id="b" label="B" />
  </SpotlightCard.Group>
);

const get = (id: string) =>
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`) as HTMLElement;
const layer = (card: HTMLElement, part: "glow" | "edge") =>
  card.querySelector<HTMLElement>(`.ow-spotlight-card__${part}`) as HTMLElement;
const px = (card: HTMLElement, name: "--_x" | "--_y") =>
  Number.parseFloat(card.style.getPropertyValue(name));
/** Ends the fades, so an opacity is read where it is going. */
const land = () => {
  for (const animation of document.getAnimations()) animation.finish();
};
const opacity = (el: HTMLElement) => Number(getComputedStyle(el).opacity);

describe("Spotlight Card", () => {
  test("is a div with two layers of light, hidden from assistive tech, before its content", async () => {
    await render(<Card id="a" />);
    const card = get("a");
    expect(card.tagName).toBe("DIV");
    expect(card.dataset.slot).toBe("spotlight-card-root");
    const [glow, edge, content] = [...card.children];
    expect(glow?.className).toBe("ow-spotlight-card__glow");
    expect(edge?.className).toBe("ow-spotlight-card__edge");
    expect(glow?.getAttribute("aria-hidden")).toBe("true");
    expect(edge?.getAttribute("aria-hidden")).toBe("true");
    expect(content?.tagName).toBe("H3");
  });

  test("render makes it a link, with the layers inside", async () => {
    await render(
      <SpotlightCard.Root render={<a href="#docs" />} data-testid="a">
        Docs
      </SpotlightCard.Root>,
    );
    const card = get("a");
    expect(card.tagName).toBe("A");
    expect(card.getAttribute("href")).toBe("#docs");
    expect(card.querySelectorAll("[aria-hidden=true]")).toHaveLength(2);
    expect(card.textContent).toBe("Docs");
  });

  test("takes className and a ref, and keeps the user's handlers", async () => {
    let entered = 0;
    let target: HTMLElement | null = null;
    await render(
      <SpotlightCard.Root
        data-testid="a"
        className="mine"
        ref={(el) => {
          target = el;
        }}
        onPointerEnter={() => {
          entered++;
        }}
      >
        x
      </SpotlightCard.Root>,
    );
    const card = get("a");
    expect(card.className).toBe("ow-spotlight-card mine");
    expect(target).toBe(card);
    await userEvent.hover(card);
    expect(entered).toBe(1);
    expect(card.hasAttribute("data-lit")).toBe(true);
  });

  test("is calm at rest: the layers are invisible", async () => {
    await render(<Card id="a" />);
    const card = get("a");
    expect(card.hasAttribute("data-lit")).toBe(false);
    expect(opacity(layer(card, "glow"))).toBe(0);
    expect(opacity(layer(card, "edge"))).toBe(0);
  });

  test("the pointer lights it where it is, and the light stays where the pointer left", async () => {
    await render(<Card id="a" />);
    const card = get("a");
    const box = card.getBoundingClientRect();
    await userEvent.hover(card, { position: { x: 50, y: 30 } });
    expect(card.hasAttribute("data-lit")).toBe(true);
    expect(px(card, "--_x")).toBeCloseTo(50, 0);
    expect(px(card, "--_y")).toBeCloseTo(30, 0);
    land();
    await expect.poll(() => opacity(layer(card, "glow"))).toBe(1);
    expect(opacity(layer(card, "edge"))).toBe(1);
    // The disc is centered on the pointer, by translate alone.
    const disc = getComputedStyle(layer(card, "glow"), "::before");
    expect(disc.translate).toBe("-130px -150px");
    expect(disc.willChange).toBe("translate");
    await userEvent.hover(card, { position: { x: 120, y: 60 } });
    await expect.poll(() => px(card, "--_x")).toBeCloseTo(120, 0);
    expect(px(card, "--_y")).toBeCloseTo(60, 0);
    await userEvent.unhover(card);
    expect(card.hasAttribute("data-lit")).toBe(false);
    expect(px(card, "--_x")).toBeCloseTo(120, 0);
    land();
    await expect.poll(() => opacity(layer(card, "glow"))).toBe(0);
    expect(box.width).toBe(200);
  });

  test("in a group the light is one: the neighbour's edge is lit by a pointer on the other card", async () => {
    await render(grid);
    const [group, a, b] = [get("group"), get("a"), get("b")];
    await userEvent.hover(a, { position: { x: 190, y: 50 } });
    expect(group.hasAttribute("data-lit")).toBe(true);
    // The card itself is not lit: the group is.
    expect(a.hasAttribute("data-lit")).toBe(false);
    // Relative to B, the pointer is 24px (the gap) left of its corner, less 10px inside A.
    await expect.poll(() => px(b, "--_x")).toBeCloseTo(190 - 224, 0);
    expect(px(b, "--_y")).toBeCloseTo(50, 0);
    land();
    await expect.poll(() => opacity(layer(b, "edge"))).toBe(1);
    await userEvent.unhover(a);
    // Over the gap, still inside the group.
    await userEvent.hover(group, { position: { x: 212, y: 50 } });
    expect(group.hasAttribute("data-lit")).toBe(true);
    await userEvent.unhover(group);
    expect(group.hasAttribute("data-lit")).toBe(false);
  });

  test("a tap lights it at the finger, and it fades after the finger lifts", async () => {
    await render(<Card id="a" />);
    const card = get("a");
    const box = card.getBoundingClientRect();
    const at = {
      clientX: box.left + 40,
      clientY: box.top + 20,
      pointerType: "touch",
      bubbles: true,
    };
    card.dispatchEvent(new PointerEvent("pointerdown", at));
    expect(card.hasAttribute("data-lit")).toBe(true);
    expect(px(card, "--_x")).toBeCloseTo(40, 0);
    expect(px(card, "--_y")).toBeCloseTo(20, 0);
    card.dispatchEvent(new PointerEvent("pointerup", at));
    expect(card.hasAttribute("data-lit")).toBe(true);
    await expect.poll(() => card.hasAttribute("data-lit")).toBe(false);
  });

  test("a cancelled touch takes the light at once, and touch ignores hover leave", async () => {
    await render(<Card id="a" />);
    const card = get("a");
    const at = { clientX: 10, clientY: 10, pointerType: "touch", bubbles: true };
    card.dispatchEvent(new PointerEvent("pointerdown", at));
    card.dispatchEvent(new PointerEvent("pointerleave", at));
    expect(card.hasAttribute("data-lit")).toBe(true);
    card.dispatchEvent(new PointerEvent("pointercancel", at));
    expect(card.hasAttribute("data-lit")).toBe(false);
  });

  test("a focusable card shows the focus ring", async () => {
    await render(
      <SpotlightCard.Root render={<a href="#x" />} data-testid="a">
        Link
      </SpotlightCard.Root>,
    );
    await userEvent.keyboard("{Tab}");
    const card = get("a");
    expect(document.activeElement).toBe(card);
    const style = getComputedStyle(card);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineWidth).toBe("2px");
  });

  test("--ow-glow: 0 puts the light out, and the accent recolors it", async () => {
    await render(
      <>
        <div data-testid="off" style={{ "--ow-glow": 0 } as React.CSSProperties}>
          <Card id="a" />
        </div>
        <div style={{ "--ow-accent": "rgb(255 0 0)" } as React.CSSProperties}>
          <Card id="b" />
        </div>
      </>,
    );
    const image = (id: string) =>
      getComputedStyle(layer(get(id), "edge"), "::before").backgroundImage;
    expect(image("a")).not.toMatch(/ 0\.[1-9]|, 0 \)/);
    expect(image("a")).toMatch(/\/ 0\)/);
    expect(image("b")).toMatch(/1 0 0|255, 0, 0|1, 0, 0|0\.99|0\.62/);
  });

  test("the light follows the pointer in reduced motion, by fade alone", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    await render(<Card id="a" />);
    const card = get("a");
    await userEvent.hover(card, { position: { x: 70, y: 40 } });
    expect(px(card, "--_x")).toBeCloseTo(70, 0);
    const glow = layer(card, "glow");
    expect(getComputedStyle(glow).transitionProperty).toBe("opacity");
    expect(getComputedStyle(glow, "::before").transitionProperty).toBe("all");
  });

  test("forced colors: no light, and the edge is an outline", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    await commands.setForcedColors("active");
    await render(<Card id="a" />);
    const card = get("a");
    expect(getComputedStyle(layer(card, "glow")).display).toBe("none");
    expect(getComputedStyle(layer(card, "edge")).display).toBe("none");
    expect(getComputedStyle(card).outlineStyle).toBe("solid");
    expect(getComputedStyle(card).outlineColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("more contrast draws an edge", async () => {
    onTestFinished(() => commands.setContrast("no-preference"));
    await render(<Card id="a" />);
    const before = getComputedStyle(get("a")).boxShadow;
    await commands.setContrast("more");
    expect(getComputedStyle(get("a")).boxShadow).not.toBe(before);
  });

  test("renders on the server with the layers and no light", () => {
    const html = renderToString(<Card id="a" />);
    expect(html).toContain("ow-spotlight-card__glow");
    expect(html).toContain("ow-spotlight-card__edge");
    expect(html).not.toContain("data-lit");
  });

  test("passes axe in light and dark, and the light never costs the text its contrast", async () => {
    await render(grid);
    const group = get("group");
    const card = get("a");
    onTestFinished(() => {
      delete document.documentElement.dataset.theme;
    });
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      expect(await axeReport(group)).toEqual({ violations: [], contrastUnknown: [] });
      await userEvent.hover(card, { position: { x: 100, y: 50 } });
      land();
      // axe cannot read text under the translucent light, so it is checked here: the strongest
      // part of the glow (at the pointer) over the panel, against the text and the muted text.
      const report = await axeReport(group);
      expect(report.violations).toEqual([]);
      const panel = getComputedStyle(card).backgroundColor;
      const disc = getComputedStyle(layer(card, "glow"), "::before").backgroundImage;
      const peak = /color\(srgb [^)]+\)|rgba?\([^)]+\)/.exec(disc)?.[0] ?? "";
      const lit = composite(panel, peak);
      for (const color of [getComputedStyle(card).color, resolvedColor("var(--ow-muted)")]) {
        expect(contrast(composite(panel, color), lit)).toBeGreaterThanOrEqual(4.5);
      }
      await userEvent.unhover(card);
      land();
    }
  });

  test("runs no rAF and no animations when idle, after the pointer moved", async () => {
    await render(grid);
    await userEvent.hover(get("a"), { position: { x: 20, y: 20 } });
    await userEvent.hover(get("b"), { position: { x: 80, y: 60 } });
    await userEvent.unhover(get("b"));
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});
