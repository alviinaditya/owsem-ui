import { type CSSProperties, createRef, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { composite, contrast } from "../../../test/contrast.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Alert, type AlertTone } from "./index";

const root = document.documentElement;
const TONES: AlertTone[] = ["neutral", "accent", "good", "warning", "critical"];

/** The token each tone tints with, and how much of it. */
const TINTS: Record<AlertTone, string> = {
  neutral: "color-mix(in oklab, var(--ow-fg) 6%, transparent)",
  accent: "color-mix(in oklab, var(--ow-accent) 10%, transparent)",
  good: "color-mix(in oklab, var(--ow-good) 10%, transparent)",
  warning: "color-mix(in oklab, var(--ow-warning) 12%, transparent)",
  critical: "color-mix(in oklab, var(--ow-critical) 10%, transparent)",
};

const ICON_TONE: Record<AlertTone, string> = {
  neutral: "var(--ow-muted)",
  accent: "var(--ow-accent)",
  good: "var(--ow-good)",
  warning: "var(--ow-warning)",
  critical: "var(--ow-critical)",
};

/** Resolves a color (e.g. `var(--ow-good)`) to its computed rgb() inside `scope`. */
function resolve(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const all = (selector: string) => [...screen.container.querySelectorAll<HTMLElement>(selector)];
  return { screen, all, alert: all(".ow-alert")[0] as HTMLElement };
}

/** The top of the title's capitals, from the font's own metrics. */
function capTop(alert: HTMLElement): number {
  const title = alert.querySelector(".ow-alert__title") as HTMLElement;
  const style = getComputedStyle(title);
  const canvas = document.createElement("canvas").getContext("2d");
  if (!canvas || !title.firstChild) throw new Error("no canvas or text");
  canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const glyph = canvas.measureText("D");
  const range = document.createRange();
  range.selectNodeContents(title.firstChild);
  const line = range.getClientRects()[0] as DOMRect;
  return line.top + glyph.fontBoundingBoxAscent - glyph.actualBoundingBoxAscent;
}

function Full({ tone, size }: { tone?: AlertTone; size?: "sm" | "md" }) {
  return (
    <Alert.Root tone={tone} size={size}>
      <Alert.Icon />
      <Alert.Title>Deploy failed</Alert.Title>
      <Alert.Description>The build stopped at step 3.</Alert.Description>
      <Alert.Actions>
        <button type="button">Retry</button>
      </Alert.Actions>
    </Alert.Root>
  );
}

describe("Alert", () => {
  test("is a status by default and an alert when critical", async () => {
    const { all } = await mount(
      <div>
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} />
        ))}
      </div>,
    );
    expect(all(".ow-alert").map((el) => el.getAttribute("role"))).toEqual([
      "status",
      "status",
      "status",
      "status",
      "alert",
    ]);
  });

  test("a role of yours wins, in any tone", async () => {
    const { all } = await mount(
      <>
        <Alert.Root tone="critical" role="note">
          <Alert.Title>A</Alert.Title>
        </Alert.Root>
        <Alert.Root tone="good" role="alert">
          <Alert.Title>B</Alert.Title>
        </Alert.Root>
      </>,
    );
    expect(all(".ow-alert").map((el) => el.getAttribute("role"))).toEqual(["note", "alert"]);
  });

  test("names its tone and size on the root as modifier classes and data attributes", async () => {
    const { alert } = await mount(<Full tone="warning" size="sm" />);
    expect(alert.className).toBe("ow-alert ow-alert--sm ow-alert--warning");
    expect(alert.dataset.tone).toBe("warning");
    expect(alert.dataset.size).toBe("sm");
    const bare = await mount(<Alert.Root>Hi</Alert.Root>);
    expect(bare.alert.className).toBe("ow-alert ow-alert--md ow-alert--neutral");
  });

  test("each tone draws an icon of its own shape, hidden from screen readers", async () => {
    const { all } = await mount(
      <div>
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} />
        ))}
      </div>,
    );
    const icons = all(".ow-alert__icon");
    for (const icon of icons) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
      expect(icon.querySelector("svg")).not.toBeNull();
    }
    const shapes = icons.map((icon) => icon.querySelector("svg")?.innerHTML);
    // Neutral and accent share the info icon; the others each have their own.
    expect(shapes[0]).toBe(shapes[1]);
    expect(new Set(shapes.slice(1)).size).toBe(4);
  });

  test("children of the Icon replace the tone's icon", async () => {
    const { all } = await mount(
      <Alert.Root tone="good">
        <Alert.Icon>
          <svg data-mine="" viewBox="0 0 1 1" />
        </Alert.Icon>
        <Alert.Title>Saved</Alert.Title>
      </Alert.Root>,
    );
    const icon = all(".ow-alert__icon")[0] as HTMLElement;
    expect(icon.querySelectorAll("svg")).toHaveLength(1);
    expect(icon.querySelector("svg[data-mine]")).not.toBeNull();
  });

  test("a flat tint of its tone, no edge or shadow, the theme's radius, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { all } = await mount(
      <div>
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} />
        ))}
      </div>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      for (const [index, alert] of all(".ow-alert").entries()) {
        const tone = TONES[index] as AlertTone;
        const style = getComputedStyle(alert);
        expect(style.backgroundColor).toBe(resolve(TINTS[tone]));
        expect(style.borderTopWidth).toBe("0px");
        expect(style.boxShadow).toBe("none");
        expect(style.borderTopLeftRadius).toBe(style.getPropertyValue("--ow-radius").trim());
        const icon = alert.querySelector(".ow-alert__icon") as HTMLElement;
        expect(getComputedStyle(icon).color).toBe(resolve(ICON_TONE[tone]));
      }
    }
  });

  test("text has 4.5:1 on its tint over the page, in every tone and both themes", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { all } = await mount(
      <div>
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} />
        ))}
      </div>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const page = resolve("var(--ow-bg)");
      for (const alert of all(".ow-alert")) {
        const fill = composite(page, getComputedStyle(alert).backgroundColor);
        for (const part of [".ow-alert__title", ".ow-alert__description"]) {
          const text = composite(
            page,
            getComputedStyle(alert.querySelector(part) as Element).color,
          );
          expect(contrast(text, fill)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  test("sizes: md has 16px padding and a 20px icon, sm 12px and 16px", async () => {
    const { all } = await mount(
      <>
        <Full size="md" />
        <Full size="sm" />
      </>,
    );
    const [md, sm] = all(".ow-alert") as [HTMLElement, HTMLElement];
    expect(getComputedStyle(md).paddingTop).toBe("16px");
    expect(getComputedStyle(sm).paddingTop).toBe("12px");
    const size = (alert: HTMLElement) =>
      (alert.querySelector(".ow-alert__icon svg") as Element).getBoundingClientRect().width;
    expect(size(md)).toBe(20);
    expect(size(sm)).toBe(16);
    expect(Number.parseFloat(getComputedStyle(md).fontSize)).toBe(14);
    expect(Number.parseFloat(getComputedStyle(sm).fontSize)).toBe(13);
  });

  test("with a title and more, the icon's top meets the top of the title's capitals; the text stacks beside it", async () => {
    const { alert } = await mount(
      <div style={{ inlineSize: 360 }}>
        <Full />
      </div>,
    );
    const box = (selector: string) =>
      (alert.querySelector(selector) as Element).getBoundingClientRect();
    const svg = box(".ow-alert__icon svg");
    const title = box(".ow-alert__title");
    const description = box(".ow-alert__description");
    const actions = box(".ow-alert__actions");
    // Lucide's circle starts 2 of 24 units in from the svg's edge. The capitals sit in the middle of
    // the line in the house font; other fonts put them up to 1.5px off.
    expect(Math.abs(svg.top + svg.height / 12 - capTop(alert))).toBeLessThanOrEqual(1.5);
    expect(title.left).toBe(svg.right + 12);
    expect(description.left).toBe(title.left);
    expect(actions.left).toBe(title.left);
    expect(description.top - title.bottom).toBe(4);
    expect(actions.top - description.bottom).toBe(12);
  });

  test("a title alone keeps the icon centered on its line, in both sizes", async () => {
    const { all } = await mount(
      <div>
        {(["sm", "md"] as const).map((size) => (
          <Alert.Root key={size} tone="good" size={size}>
            <Alert.Icon />
            <Alert.Title>Certificate installed</Alert.Title>
          </Alert.Root>
        ))}
      </div>,
    );
    for (const alert of all(".ow-alert")) {
      const svg = (alert.querySelector(".ow-alert__icon svg") as Element).getBoundingClientRect();
      const title = (alert.querySelector(".ow-alert__title") as Element).getBoundingClientRect();
      expect(svg.top + svg.height / 2).toBeCloseTo(title.top + title.height / 2, 0);
    }
  });

  test("the small size lines the icon up with the title's capitals too", async () => {
    const { alert } = await mount(<Full size="sm" />);
    const svg = (alert.querySelector(".ow-alert__icon svg") as Element).getBoundingClientRect();
    expect(Math.abs(svg.top + svg.height / 12 - capTop(alert))).toBeLessThanOrEqual(1.5);
  });

  test("without a title the description sits on the icon's line", async () => {
    const { alert } = await mount(
      <Alert.Root tone="warning">
        <Alert.Icon />
        <Alert.Description>Over the RAM that is left.</Alert.Description>
      </Alert.Root>,
    );
    const svg = (alert.querySelector(".ow-alert__icon svg") as Element).getBoundingClientRect();
    const text = (alert.querySelector(".ow-alert__description") as Element).getBoundingClientRect();
    expect(svg.top + svg.height / 2).toBeCloseTo(text.top + 10, 0);
  });

  test("without an icon the text starts at the padding", async () => {
    const { alert } = await mount(
      <Alert.Root>
        <Alert.Title>Plain</Alert.Title>
      </Alert.Root>,
    );
    const title = (alert.querySelector(".ow-alert__title") as Element).getBoundingClientRect();
    expect(title.left - alert.getBoundingClientRect().left).toBe(16);
  });

  test("right to left: the icon is at the right", async () => {
    const { alert } = await mount(
      <div dir="rtl">
        <Full />
      </div>,
    );
    const icon = (alert.querySelector(".ow-alert__icon") as Element).getBoundingClientRect();
    const title = (alert.querySelector(".ow-alert__title") as Element).getBoundingClientRect();
    expect(icon.left).toBeGreaterThan(title.right);
  });

  test("passes className, style, render, and ref through on every part", async () => {
    const refs = {
      root: createRef<HTMLDivElement>(),
      icon: createRef<HTMLSpanElement>(),
      title: createRef<HTMLDivElement>(),
      description: createRef<HTMLDivElement>(),
      actions: createRef<HTMLDivElement>(),
    };
    const { alert } = await mount(
      <Alert.Root ref={refs.root} className="mine" style={{ marginInline: "3px" }} id="a">
        <Alert.Icon ref={refs.icon} className="mine" />
        {/* biome-ignore lint/a11y/useHeadingContent: the Title gives the heading its text */}
        <Alert.Title ref={refs.title} className="mine" render={<h2 />}>
          T
        </Alert.Title>
        <Alert.Description ref={refs.description} className="mine" render={<p />}>
          D
        </Alert.Description>
        <Alert.Actions ref={refs.actions} className="mine" />
      </Alert.Root>,
    );
    expect(refs.root.current).toBe(alert);
    expect(alert.id).toBe("a");
    expect(alert.style.marginInline).toBe("3px");
    expect(alert.className).toBe("ow-alert ow-alert--md ow-alert--neutral mine");
    expect(refs.icon.current?.className).toBe("ow-alert__icon mine");
    expect(refs.title.current?.tagName).toBe("H2");
    expect(refs.title.current?.className).toBe("ow-alert__title mine");
    expect(refs.description.current?.tagName).toBe("P");
    expect(refs.actions.current?.className).toBe("ow-alert__actions mine");
  });

  test("a theme token set on an alert changes it alone (TK-9)", async () => {
    const { all } = await mount(
      <>
        <Full tone="good" />
        <Alert.Root tone="good" style={{ "--ow-good": "rgb(255, 0, 0)" } as CSSProperties}>
          <Alert.Title>Mine</Alert.Title>
        </Alert.Root>
      </>,
    );
    const [plain, mine] = all(".ow-alert") as [HTMLElement, HTMLElement];
    expect(getComputedStyle(mine).backgroundColor).not.toBe(
      getComputedStyle(plain).backgroundColor,
    );
    expect(getComputedStyle(plain).backgroundColor).toBe(resolve(TINTS.good));
  });

  test("more contrast draws the edge in --ow-edge", async () => {
    onTestFinished(() => commands.setContrast("no-preference"));
    const { alert } = await mount(<Full />);
    await commands.setContrast("more");
    expect(getComputedStyle(alert).outlineColor).toBe(resolve("var(--ow-edge)"));
  });

  test("keeps its edge in forced colors, and the icon is the text color (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { alert } = await mount(<Full tone="critical" />);
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const style = getComputedStyle(alert);
    expect(style.outlineWidth).toBe("1px");
    expect(style.outlineColor).not.toBe(getComputedStyle(document.body).backgroundColor);
    const icon = alert.querySelector(".ow-alert__icon") as HTMLElement;
    expect(getComputedStyle(icon).color).toBe(getComputedStyle(alert).color);
  });

  test("renders on the server, without warnings", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => errors.mockRestore());
    const html = renderToString(<Full tone="critical" size="sm" />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("ow-alert--critical");
    expect(html).toContain("ow-alert__icon");
    expect(errors).not.toHaveBeenCalled();
  });

  test("has no axe violations in light and dark, in every tone and size", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main style={{ display: "grid", gap: 16, inlineSize: 420 }}>
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} />
        ))}
        {TONES.map((tone) => (
          <Full key={tone} tone={tone} size="sm" />
        ))}
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle, after a change of tone too", async () => {
    const screen = await render(<Full tone="neutral" />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
    await screen.rerender(<Full tone="critical" />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const { screen } = await mount(<Full />);
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "alert",
    "alert-icon",
    "alert-title",
    "alert-description",
    "alert-actions",
  ]);
});
