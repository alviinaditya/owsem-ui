import { type CSSProperties, createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { StatusDot, type StatusDotTone } from "./index";

const root = document.documentElement;

async function mount(ui: ReactNode): Promise<HTMLElement[]> {
  const screen = await render(ui);
  return [...screen.container.querySelectorAll<HTMLElement>(".ow-status-dot")];
}

/** Resolves a color (e.g. `var(--ow-good)`) to its computed rgb() inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const TONES: Record<StatusDotTone, string> = {
  neutral: "var(--ow-muted)",
  accent: "var(--ow-accent)",
  good: "var(--ow-good)",
  warning: "var(--ow-warning)",
  critical: "var(--ow-critical)",
};

/** The CSS animations running on the dot's wave. */
const waves = (dot: Element) =>
  dot
    .getAnimations({ subtree: true })
    .filter((animation): animation is CSSAnimation => animation instanceof CSSAnimation)
    .map((animation) => animation.animationName);

describe("StatusDot", () => {
  test("renders a span hidden from assistive technology, with its size and tone", async () => {
    const [dot] = await mount(<StatusDot />);
    if (!dot) throw new Error("no dot");
    expect(dot.tagName).toBe("SPAN");
    expect(dot.getAttribute("aria-hidden")).toBe("true");
    expect(dot.hasAttribute("role")).toBe(false);
    expect(dot.dataset.size).toBe("md");
    expect(dot.dataset.tone).toBe("neutral");
    expect(dot.className).toBe("ow-status-dot ow-status-dot--md ow-status-dot--neutral");
    expect(dot.childElementCount).toBe(0);
  });

  test("a label makes it an image with that name, and so does an aria-label", async () => {
    const [named, labelled] = await mount(
      <>
        <StatusDot tone="good" label="Online" />
        <StatusDot tone="critical" aria-label="Down" />
      </>,
    );
    expect(named?.getAttribute("role")).toBe("img");
    expect(named?.getAttribute("aria-label")).toBe("Online");
    expect(named?.hasAttribute("aria-hidden")).toBe(false);
    expect(labelled?.getAttribute("role")).toBe("img");
    expect(labelled?.getAttribute("aria-label")).toBe("Down");
    expect(labelled?.hasAttribute("aria-hidden")).toBe(false);
  });

  test("passes className, style, render, and ref through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const [plain, rendered] = await mount(
      <>
        <StatusDot ref={ref} className="mine" style={{ marginInline: "3px" }} title="Live" />
        <StatusDot render={<i />} tone="good" size="lg" />
      </>,
    );
    expect(ref.current).toBe(plain);
    expect(plain?.className).toBe("ow-status-dot ow-status-dot--md ow-status-dot--neutral mine");
    expect(plain?.style.marginInline).toBe("3px");
    expect(plain?.title).toBe("Live");
    expect(rendered?.tagName).toBe("I");
    expect(rendered?.dataset.tone).toBe("good");
    expect(rendered?.dataset.size).toBe("lg");
  });

  test("is a circle of 6, 8, or 10 px", async () => {
    const dots = await mount(
      <>
        <StatusDot size="sm" />
        <StatusDot size="md" />
        <StatusDot size="lg" />
      </>,
    );
    expect(
      dots.map((dot) => {
        const box = dot.getBoundingClientRect();
        return [box.width, box.height];
      }),
    ).toEqual([
      [6, 6],
      [8, 8],
      [10, 10],
    ]);
    for (const dot of dots) expect(getComputedStyle(dot).borderTopLeftRadius).toBe("50%");
  });

  test("each tone paints the dot in its token, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const tones = Object.keys(TONES) as StatusDotTone[];
    const dots = await mount(tones.map((tone) => <StatusDot key={tone} tone={tone} />));
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      tones.forEach((tone, i) => {
        const dot = dots[i] as HTMLElement;
        expect(getComputedStyle(dot).backgroundColor, `${theme} ${tone}`).toBe(
          resolveColor(TONES[tone]),
        );
      });
    }
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const [dot, other] = await mount(
      <>
        <StatusDot tone="good" style={{ "--ow-good": "rgb(255, 0, 0)" } as CSSProperties} />
        <StatusDot tone="good" />
      </>,
    );
    if (!dot || !other) throw new Error("no dots");
    expect(getComputedStyle(dot).backgroundColor).toBe("rgb(255, 0, 0)");
    expect(getComputedStyle(other).backgroundColor).toBe(resolveColor("var(--ow-good)"));
  });

  test("ping draws a wave that grows from the dot and fades, on its own layer", async () => {
    const [dot] = await mount(<StatusDot tone="good" ping />);
    if (!dot) throw new Error("no dot");
    expect(dot.classList.contains("ow-status-dot--ping")).toBe(true);
    const wave = getComputedStyle(dot, "::before");
    expect(wave.content).toBe('""');
    expect(wave.position).toBe("absolute");
    expect(wave.backgroundColor).toBe(resolveColor("var(--ow-good)"));
    expect(wave.animationName).toBe("ow-status-dot-ping");
    expect(wave.animationIterationCount).toBe("infinite");
    expect(wave.willChange).toBe("transform, opacity");
    await expect.poll(() => waves(dot)).toEqual(["ow-status-dot-ping"]);
  });

  test("under reduced motion the wave stops and nothing runs; the dot stays", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const [dot] = await mount(<StatusDot tone="good" ping />);
    if (!dot) throw new Error("no dot");
    expect(getComputedStyle(dot, "::before").animationName).toBe("none");
    expect(getComputedStyle(dot, "::before").opacity).toBe("0");
    expect(getComputedStyle(dot).backgroundColor).toBe(resolveColor("var(--ow-good)"));
    expect(waves(dot)).toEqual([]);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("a smaller motion scale spreads the wave less", async () => {
    const [full, none] = await mount(
      <>
        <StatusDot ping />
        <StatusDot ping style={{ "--ow-motion-scale": "0" } as CSSProperties} />
      </>,
    );
    if (!full || !none) throw new Error("no dots");
    expect(getComputedStyle(full).getPropertyValue("--_spread")).not.toBe("");
    const spread = (dot: Element) => {
      const probe = document.createElement("span");
      probe.style.inlineSize = "calc(var(--_spread) * 1px)";
      dot.append(probe);
      const width = getComputedStyle(probe).width;
      probe.remove();
      return width;
    };
    expect(spread(full)).toBe("2.5px");
    expect(spread(none)).toBe("1px");
  });

  test("keeps its shape in forced colors: the dot and its wave are the text color (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const [dot] = await mount(<StatusDot tone="good" ping />);
    if (!dot) throw new Error("no dot");
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const ink = getComputedStyle(document.body).color;
    expect(getComputedStyle(dot).backgroundColor).toBe(ink);
    expect(getComputedStyle(dot, "::before").backgroundColor).toBe(ink);
  });

  test("has no axe violations in light and dark, beside a label or named", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <p>
          <StatusDot tone="good" ping /> Healthy
        </p>
        <p>
          <StatusDot tone="warning" /> Degraded
        </p>
        <p>
          Server <StatusDot tone="critical" label="Down" />
        </p>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle, without ping", async () => {
    await mount(
      <>
        <StatusDot />
        <StatusDot tone="good" size="lg" />
      </>,
    );
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(<StatusDot ping />);
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual(["status-dot"]);
});
