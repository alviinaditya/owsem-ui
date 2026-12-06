import { type CSSProperties, createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Skeleton } from "./index";

const root = document.documentElement;

async function mount(ui: ReactNode): Promise<HTMLElement[]> {
  const screen = await render(ui);
  return [...screen.container.querySelectorAll<HTMLElement>(".ow-skeleton")];
}

async function one(ui: ReactNode): Promise<HTMLElement> {
  const [skeleton] = await mount(ui);
  if (!skeleton) throw new Error("no skeleton");
  return skeleton;
}

/** Resolves a color (e.g. `var(--ow-fg)`) to its computed rgb() inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const TINT = "color-mix(in oklab, var(--ow-fg) 8%, transparent)";

/** Stops the pulse, so the tint reads at full strength. */
function still(el: HTMLElement): void {
  for (const animation of el.getAnimations()) animation.cancel();
}

describe("Skeleton", () => {
  test("renders a span hidden from assistive technology, a rect by default", async () => {
    const skeleton = await one(<Skeleton />);
    expect(skeleton.tagName).toBe("SPAN");
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    expect(skeleton.dataset.variant).toBe("rect");
    expect(skeleton.className).toBe("ow-skeleton ow-skeleton--rect");
  });

  test("passes className, style, render, and ref through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const [plain, rendered] = await mount(
      <>
        <Skeleton ref={ref} className="mine" style={{ marginInline: "3px" }} title="x" />
        <Skeleton render={<div />} />
      </>,
    );
    expect(ref.current).toBe(plain);
    expect(plain?.className).toBe("ow-skeleton ow-skeleton--rect mine");
    expect(plain?.style.marginInline).toBe("3px");
    expect(plain?.title).toBe("x");
    expect(rendered?.tagName).toBe("DIV");
  });

  test("a rect is a control's height with the theme's corners; width and height set its size", async () => {
    const [bare, sized] = await mount(
      <div style={{ inlineSize: 300 }}>
        <Skeleton />
        <Skeleton width={120} height="2rem" />
      </div>,
    );
    if (!bare || !sized) throw new Error("no skeletons");
    expect(bare.getBoundingClientRect().height).toBe(40);
    expect(bare.getBoundingClientRect().width).toBe(300);
    expect(getComputedStyle(bare).borderTopLeftRadius).toBe(
      getComputedStyle(root).getPropertyValue("--ow-radius").trim(),
    );
    expect(sized.getBoundingClientRect().width).toBe(120);
    expect(sized.getBoundingClientRect().height).toBe(32);
  });

  test("a circle is round at any width, 40px until it is given one", async () => {
    // A flex row taller than the circles, which would stretch them.
    const [bare, wide, tall] = await mount(
      <div style={{ display: "flex", blockSize: 80 }}>
        <Skeleton variant="circle" />
        <Skeleton variant="circle" width={24} />
        <Skeleton variant="circle" height="3rem" />
      </div>,
    );
    if (!bare || !wide || !tall) throw new Error("no skeletons");
    const sides = (el: HTMLElement) => {
      const box = el.getBoundingClientRect();
      return [box.width, box.height];
    };
    expect(sides(bare)).toEqual([40, 40]);
    expect(sides(wide)).toEqual([24, 24]);
    expect(sides(tall)).toEqual([48, 48]);
    expect(getComputedStyle(bare).borderTopLeftRadius).toBe("50%");
  });

  test("a text Skeleton is a stack of lines, each one line of the text around it tall", async () => {
    const skeleton = await one(
      <div style={{ inlineSize: 200, fontSize: 16, lineHeight: "24px" }}>
        <Skeleton variant="text" lines={3} />
      </div>,
    );
    const lines = [...skeleton.querySelectorAll<HTMLElement>(".ow-skeleton__line")];
    expect(lines).toHaveLength(3);
    expect(skeleton.getBoundingClientRect().height).toBeCloseTo(72, 1);
    // The text Skeleton draws no tint of its own; its lines do.
    expect(getComputedStyle(skeleton).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    const [first, , last] = lines.map((line) => line.getBoundingClientRect());
    if (!first || !last) throw new Error("no lines");
    // The bar is centered in its line box.
    const top = first.top - skeleton.getBoundingClientRect().top;
    expect(top).toBeCloseTo((24 - first.height) / 2, 1);
    expect(first.height).toBeCloseTo(0.8 * 16, 1);
    expect(first.width).toBe(200);
    // The last of several lines is shorter.
    expect(last.width).toBe(120);
  });

  test("a single text line is full width, and lines is at least one", async () => {
    const [single, none] = await mount(
      <div style={{ inlineSize: 200 }}>
        <Skeleton variant="text" />
        <Skeleton variant="text" lines={0} />
      </div>,
    );
    for (const skeleton of [single, none]) {
      const lines = skeleton?.querySelectorAll<HTMLElement>(".ow-skeleton__line") ?? [];
      expect(lines).toHaveLength(1);
      expect(lines[0]?.getBoundingClientRect().width).toBe(200);
    }
  });

  test("a rect and a circle hold no lines", async () => {
    const skeletons = await mount(
      <>
        <Skeleton lines={3} />
        <Skeleton variant="circle" lines={3} />
      </>,
    );
    for (const skeleton of skeletons) {
      expect(skeleton.querySelector(".ow-skeleton__line")).toBeNull();
    }
  });

  test("is a tint of the text color with no edge or shadow, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const skeleton = await one(<Skeleton />);
    const text = await one(<Skeleton variant="text" />);
    still(skeleton);
    still(text);
    const line = text.querySelector(".ow-skeleton__line");
    if (!line) throw new Error("no line");
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      for (const el of [skeleton, line]) {
        const style = getComputedStyle(el);
        expect(style.backgroundColor).toBe(resolveColor(TINT));
        expect(style.boxShadow).toBe("none");
        expect(style.borderTopWidth).toBe("0px");
      }
    }
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const skeleton = await one(
      <Skeleton style={{ "--ow-fg": "rgb(255, 0, 0)" } as CSSProperties} />,
    );
    expect(getComputedStyle(skeleton).backgroundColor).not.toBe(resolveColor(TINT));
  });

  test("keeps its edge in forced colors (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const skeleton = await one(<Skeleton />);
    const text = await one(<Skeleton variant="text" />);
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const line = text.querySelector(".ow-skeleton__line");
    if (!line) throw new Error("no line");
    for (const el of [skeleton, line]) {
      const style = getComputedStyle(el);
      expect(style.outlineWidth).toBe("1px");
      expect(style.outlineColor).not.toBe(getComputedStyle(document.body).backgroundColor);
    }
  });

  test("pulses its opacity alone, with no movement", async () => {
    const skeleton = await one(<Skeleton />);
    const style = getComputedStyle(skeleton);
    expect(style.animationName).toBe("ow-skeleton-pulse");
    expect(style.animationDuration).toBe("2s");
    expect(style.animationIterationCount).toBe("infinite");
    const [animation] = skeleton.getAnimations();
    const keyframes = (animation?.effect as KeyframeEffect | null)?.getKeyframes() ?? [];
    const properties = new Set(
      keyframes.flatMap((frame) =>
        Object.keys(frame).filter(
          (key) => !["offset", "computedOffset", "easing", "composite"].includes(key),
        ),
      ),
    );
    expect([...properties]).toEqual(["opacity"]);
  });

  test("has no axe violations in light and dark, inside a busy region", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <section aria-busy="true" aria-label="Profile">
          <p role="status">Loading the profile</p>
          <Skeleton variant="circle" />
          <Skeleton variant="text" lines={2} />
          <Skeleton />
        </section>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  // Idle cost: a Skeleton is shown only while something loads, and pulsing is what it is for, so
  // it is the exception to "no animations when idle". It still runs no rAF, its pulse is one CSS
  // animation of opacity, and under reduced motion nothing runs at all.
  test("pulses with one CSS animation and no rAF", { timeout: 15_000 }, async () => {
    await mount(
      <>
        <Skeleton />
        <Skeleton variant="text" lines={3} />
      </>,
    );
    expect(await measureIdle()).toEqual({
      rafCalls: 0,
      runningAnimations: ["ow-skeleton-pulse"],
    });
  });

  test("runs no rAF and no animations when motion is reduced", { timeout: 15_000 }, async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const skeleton = await one(<Skeleton variant="text" lines={2} />);
    expect(getComputedStyle(skeleton).animationName).toBe("none");
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(<Skeleton variant="text" lines={2} />);
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual(["skeleton", "skeleton-line", "skeleton-line"]);
});
