import { createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle } from "../../../test/raf-counter.ts";
import { Button } from "../button";
import { Spinner } from "./index";

const root = document.documentElement;

async function mount(ui: ReactNode): Promise<HTMLElement[]> {
  const screen = await render(ui);
  return [...screen.container.querySelectorAll<HTMLElement>(".ow-spinner")];
}

async function one(ui: ReactNode): Promise<HTMLElement> {
  const [spinner] = await mount(ui);
  if (!spinner) throw new Error("no spinner");
  return spinner;
}

const svgOf = (el: Element): SVGSVGElement => {
  const svg = el.querySelector("svg");
  if (!svg) throw new Error("no svg");
  return svg;
};

const MOTION = [
  "animationName",
  "animationDuration",
  "animationTimingFunction",
  "animationIterationCount",
  "animationDirection",
] as const;
const motionOf = (el: Element) => {
  const style = getComputedStyle(el);
  return Object.fromEntries(
    MOTION.map((name) => [
      name,
      // The keyframes are ow-spinner-* here and ow-button-* in Button: the same frames.
      name === "animationName" ? style[name].replace(/^ow-(spinner|button)-/, "") : style[name],
    ]),
  );
};

describe("Spinner", () => {
  test("is a status region with a visually hidden label, Loading by default", async () => {
    const screen = await render(
      <>
        <Spinner />
        <Spinner label="Memuat" />
      </>,
    );
    const [plain, translated] = screen.container.querySelectorAll<HTMLElement>(".ow-spinner");
    expect(plain?.getAttribute("role")).toBe("status");
    expect(plain?.textContent).toBe("Loading");
    expect(translated?.textContent).toBe("Memuat");
    await expect.element(screen.getByRole("status").first()).toHaveTextContent("Loading");
    const label = plain?.querySelector<HTMLElement>(".ow-spinner__label");
    if (!label) throw new Error("no label");
    const box = label.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([1, 1]);
    expect(getComputedStyle(label).clipPath).toBe("inset(50%)");
    expect(svgOf(plain as HTMLElement).getAttribute("aria-hidden")).toBe("true");
  });

  test("with aria-hidden it is decoration only: no role and no label", async () => {
    const [flag, text] = await mount(
      <>
        <Spinner aria-hidden />
        <Spinner aria-hidden="true" />
      </>,
    );
    for (const spinner of [flag, text]) {
      expect(spinner?.getAttribute("aria-hidden")).toBe("true");
      expect(spinner?.hasAttribute("role")).toBe(false);
      expect(spinner?.querySelector(".ow-spinner__label")).toBeNull();
      expect(spinner?.textContent).toBe("");
    }
  });

  test("passes className, style, render, and ref through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const [plain, rendered] = await mount(
      <>
        <Spinner ref={ref} className="mine" style={{ marginInline: "3px" }} title="x" />
        <Spinner render={<div />} />
      </>,
    );
    expect(ref.current).toBe(plain);
    expect(plain?.className).toBe("ow-spinner mine");
    expect(plain?.style.marginInline).toBe("3px");
    expect(plain?.title).toBe("x");
    expect(rendered?.tagName).toBe("DIV");
  });

  test("follows the text around it, the font size plus 2px, in the current color", async () => {
    const [small, large] = await mount(
      <>
        <p style={{ fontSize: 12, color: "rgb(1, 2, 3)" }}>
          <Spinner />
        </p>
        <p style={{ fontSize: 30 }}>
          <Spinner />
        </p>
      </>,
    );
    if (!small || !large) throw new Error("no spinners");
    expect(small.getBoundingClientRect().width).toBe(14);
    expect(small.getBoundingClientRect().height).toBe(14);
    expect(large.getBoundingClientRect().width).toBe(32);
    expect(getComputedStyle(svgOf(small)).stroke).toBe("rgb(1, 2, 3)");
    expect(small.hasAttribute("data-size")).toBe(false);
  });

  test("sm, md, and lg take Button's text sizes", async () => {
    const spinners = await mount(
      <>
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
      </>,
    );
    expect(spinners.map((el) => el.dataset.size)).toEqual(["sm", "md", "lg"]);
    expect(spinners.map((el) => el.getBoundingClientRect().width)).toEqual([15, 16, 18]);
  });

  test("looks the same as a loading Button's spinner, turning or pulsing", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    for (const size of ["sm", "md", "lg"] as const) {
      const screen = await render(
        <>
          <Button size={size} loading>
            Save
          </Button>
          <Spinner size={size} />
        </>,
      );
      const button = svgOf(screen.container.querySelector(".ow-button__spinner") as Element);
      const spinner = svgOf(screen.container.querySelector(".ow-spinner") as Element);
      const a = button.getBoundingClientRect();
      const b = spinner.getBoundingClientRect();
      expect([b.width, b.height]).toEqual([a.width, a.height]);
      expect(spinner.innerHTML).toBe(button.innerHTML);
      for (const name of ["viewBox", "stroke-width", "fill", "stroke"]) {
        expect(spinner.getAttribute(name)).toBe(button.getAttribute(name));
      }
      expect(motionOf(spinner)).toEqual(motionOf(button));
      await commands.setReducedMotion("reduce");
      expect(motionOf(spinner)).toEqual(motionOf(button));
      expect(motionOf(spinner).animationName).toBe("pulse");
      await commands.setReducedMotion("no-preference");
      await screen.unmount();
    }
  });

  test("turns with a transform on its own layer (NF-8)", async () => {
    const spinner = await one(<Spinner />);
    const style = getComputedStyle(svgOf(spinner));
    expect(style.animationName).toBe("ow-spinner-spin");
    expect(style.animationDuration).toBe("0.8s");
    expect(style.animationTimingFunction).toBe("linear");
    expect(style.willChange).toBe("transform");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <Spinner />
        <p>
          <Spinner aria-hidden /> Saving the draft
        </p>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  // Idle cost: a Spinner is shown only while something loads, and turning is what it is for, so it
  // is the exception to "no animations when idle". It runs no rAF: one CSS animation turns it, and
  // with reduced motion one CSS animation pulses it instead, with no movement.
  test("turns with one CSS animation and no rAF", { timeout: 15_000 }, async () => {
    await mount(<Spinner />);
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: ["ow-spinner-spin"] });
  });

  test("pulses instead of turning when motion is reduced, still with no rAF", {
    timeout: 15_000,
  }, async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const spinner = await one(<Spinner />);
    const style = getComputedStyle(svgOf(spinner));
    expect(style.animationName).toBe("ow-spinner-pulse");
    expect(style.animationDirection).toBe("alternate");
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: ["ow-spinner-pulse"] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(<Spinner />);
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual(["spinner", "spinner-indicator", "spinner-label"]);
});
