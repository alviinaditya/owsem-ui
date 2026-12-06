import { type CSSProperties, createRef, type ReactNode } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Badge, type BadgeTone } from "./index";

const root = document.documentElement;

async function mount(ui: ReactNode): Promise<HTMLElement[]> {
  const screen = await render(ui);
  return [...screen.container.querySelectorAll<HTMLElement>(".ow-badge")];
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

/** The tint and the text of each tone. */
const TONES: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: {
    bg: "color-mix(in oklab, var(--ow-fg) 8%, transparent)",
    fg: "color-mix(in oklab, var(--ow-muted) 70%, var(--ow-fg))",
  },
  accent: {
    bg: "color-mix(in oklab, var(--ow-accent) 14%, transparent)",
    fg: "color-mix(in oklab, var(--ow-accent) 70%, var(--ow-fg))",
  },
  good: {
    bg: "color-mix(in oklab, var(--ow-good) 14%, transparent)",
    fg: "color-mix(in oklab, var(--ow-good) 70%, var(--ow-fg))",
  },
  warning: {
    bg: "color-mix(in oklab, var(--ow-warning) 14%, transparent)",
    fg: "color-mix(in oklab, var(--ow-warning) 70%, var(--ow-fg))",
  },
  critical: {
    bg: "color-mix(in oklab, var(--ow-critical) 14%, transparent)",
    fg: "color-mix(in oklab, var(--ow-critical) 70%, var(--ow-fg))",
  },
};
const tones = Object.keys(TONES) as BadgeTone[];

const Check = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

describe("Badge", () => {
  test("renders a span with its text, size, and tone", async () => {
    const [badge] = await mount(<Badge>Draft</Badge>);
    if (!badge) throw new Error("no badge");
    expect(badge.tagName).toBe("SPAN");
    expect(badge.textContent).toBe("Draft");
    expect(badge.dataset.size).toBe("md");
    expect(badge.dataset.tone).toBe("neutral");
    expect(badge.className).toBe("ow-badge ow-badge--md ow-badge--neutral");
  });

  test("passes className, style, render, and ref through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLElement>();
    const [plain, rendered] = await mount(
      <>
        <Badge ref={ref} className="mine" style={{ marginInline: "3px" }} title="Status">
          Active
        </Badge>
        <Badge render={<a href="#domains" />} tone="accent">
          Primary
        </Badge>
      </>,
    );
    expect(ref.current).toBe(plain);
    expect(plain?.className).toBe("ow-badge ow-badge--md ow-badge--neutral mine");
    expect(plain?.style.marginInline).toBe("3px");
    expect(plain?.title).toBe("Status");
    expect(rendered?.tagName).toBe("A");
    expect(rendered?.getAttribute("href")).toBe("#domains");
    expect(rendered?.dataset.tone).toBe("accent");
    // A link looks the same: no underline.
    expect(getComputedStyle(rendered as Element).textDecorationLine).toBe("none");
  });

  test("is a pill with no edge and no shadow, 20, 24, or 28 px tall", async () => {
    const badges = await mount(
      <>
        <Badge size="sm">Small</Badge>
        <Badge size="md">Medium</Badge>
        <Badge size="lg">Large</Badge>
      </>,
    );
    expect(badges.map((badge) => badge.getBoundingClientRect().height)).toEqual([20, 24, 28]);
    expect(badges.map((badge) => getComputedStyle(badge).fontSize)).toEqual([
      "12px",
      "13px",
      "14px",
    ]);
    expect(badges.map((badge) => getComputedStyle(badge).paddingInlineStart)).toEqual([
      "8px",
      "10px",
      "12px",
    ]);
    for (const badge of badges) {
      const style = getComputedStyle(badge);
      expect(style.borderTopLeftRadius).toBe("999px");
      expect(style.borderTopWidth).toBe("0px");
      expect(style.boxShadow).toBe("none");
      expect(style.whiteSpace).toBe("nowrap");
    }
  });

  test("each tone is a flat tint with text in the tone, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const badges = await mount(
      tones.map((tone) => (
        <Badge key={tone} tone={tone}>
          {tone}
        </Badge>
      )),
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      tones.forEach((tone, i) => {
        const style = getComputedStyle(badges[i] as Element);
        expect(style.backgroundColor, `${theme} ${tone}`).toBe(resolveColor(TONES[tone].bg));
        expect(style.color, `${theme} ${tone}`).toBe(resolveColor(TONES[tone].fg));
      });
    }
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const [badge, other] = await mount(
      <>
        <Badge tone="good" style={{ "--ow-good": "rgb(255, 0, 0)" } as CSSProperties}>
          Active
        </Badge>
        <Badge tone="good">Active</Badge>
      </>,
    );
    if (!badge || !other) throw new Error("no badges");
    expect(getComputedStyle(badge).color).not.toBe(getComputedStyle(other).color);
    expect(getComputedStyle(badge).backgroundColor).not.toBe(
      getComputedStyle(other).backgroundColor,
    );
    expect(getComputedStyle(other).color).toBe(resolveColor(TONES.good.fg));
  });

  test("an icon leads the text at the text's size, with the gap", async () => {
    const [badge] = await mount(
      <Badge tone="good" size="lg">
        <Check />
        Installed
      </Badge>,
    );
    const icon = badge?.querySelector("svg");
    if (!badge || !icon) throw new Error("no icon");
    const box = icon.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([14, 14]);
    expect(getComputedStyle(badge).columnGap).toBe("6px");
  });

  test("dot leads the text with a Status Dot in the badge's tone, hidden from assistive technology", async () => {
    const [small, medium, large] = await mount(
      <>
        <Badge size="sm" tone="warning" dot>
          Degraded
        </Badge>
        <Badge tone="good" dot>
          Healthy
        </Badge>
        <Badge size="lg" tone="critical" dot="ping">
          Incident
        </Badge>
      </>,
    );
    const dots = [small, medium, large].map((badge) => badge?.querySelector(".ow-status-dot"));
    expect(dots.map((dot) => dot?.getAttribute("data-tone"))).toEqual([
      "warning",
      "good",
      "critical",
    ]);
    expect(dots.map((dot) => dot?.getAttribute("data-size"))).toEqual(["sm", "sm", "md"]);
    expect(dots.map((dot) => dot?.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    expect(small?.firstElementChild).toBe(dots[0]);
    expect(small?.textContent).toBe("Degraded");
    expect(dots[1]?.classList.contains("ow-status-dot--ping")).toBe(false);
    expect(dots[2]?.classList.contains("ow-status-dot--ping")).toBe(true);
    expect(getComputedStyle(dots[2] as Element, "::before").animationName).toBe(
      "ow-status-dot-ping",
    );
  });

  test("keeps its edge in forced colors (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const [badge] = await mount(<Badge tone="good">Active</Badge>);
    if (!badge) throw new Error("no badge");
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const style = getComputedStyle(badge);
    expect(style.outlineWidth).toBe("1px");
    expect(style.outlineColor).not.toBe(getComputedStyle(document.body).backgroundColor);
  });

  test("rendered as a link, keyboard focus draws the ring outside the pill", async () => {
    const [badge] = await mount(<Badge render={<a href="#primary" />}>Primary</Badge>);
    if (!badge) throw new Error("no badge");
    badge.focus({ focusVisible: true } as FocusOptions);
    await expect.poll(() => badge.matches(":focus-visible")).toBe(true);
    const style = getComputedStyle(badge);
    expect(style.outlineWidth).toBe("2px");
    expect(style.outlineOffset).toBe("2px");
    expect(style.outlineColor).toBe(resolveColor("var(--ow-focus)"));
  });

  test("has no axe violations in light and dark, in every tone", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <p>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} size="sm">
              {tone}
            </Badge>
          ))}
        </p>
        <p>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} dot>
              {tone}
            </Badge>
          ))}
        </p>
        <p>
          <Badge tone="good" size="lg">
            <Check />
            Installed
          </Badge>
        </p>
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount(
      <>
        <Badge>Draft</Badge>
        <Badge tone="good" dot>
          Healthy
        </Badge>
      </>,
    );
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const screen = await render(
    <Badge tone="good" dot>
      Healthy
    </Badge>,
  );
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual(["badge", "status-dot"]);
});
