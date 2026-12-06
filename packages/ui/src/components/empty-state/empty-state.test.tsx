import { type CSSProperties, createRef } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { EmptyState, type EmptyStateSize } from "./index";

const root = document.documentElement;

const q = <T extends HTMLElement = HTMLElement>(selector: string, scope: ParentNode = document) => {
  const el = scope.querySelector<T>(selector);
  if (!el) throw new Error(`no ${selector}`);
  return el;
};

/** Resolves a value of `property` (e.g. a token) to its computed form inside `scope`. */
function resolve(property: string, value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.setProperty(property, value);
  scope.append(probe);
  const computed = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return computed;
}

const color = (value: string, scope?: Element) => resolve("color", value, scope);
const box = (el: Element) => el.getBoundingClientRect();

// Lucide "inbox".
const Inbox = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

function Full(props: EmptyState.Root.Props & { description?: boolean }) {
  const { description = true, ...rest } = props;
  return (
    <EmptyState.Root style={{ inlineSize: 400 }} {...rest}>
      <EmptyState.Icon>
        <Inbox />
      </EmptyState.Icon>
      <EmptyState.Title>No apps yet</EmptyState.Title>
      {description ? (
        <EmptyState.Description>
          Install one from the catalog to see it here.
        </EmptyState.Description>
      ) : null}
      <EmptyState.Actions>
        <button type="button">Open catalog</button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}

describe("Empty State", () => {
  test("renders its parts with their elements, classes, and slots; the Icon is hidden", async () => {
    const screen = await render(<Full />);
    const block = q(".ow-empty-state");
    expect(block.tagName).toBe("DIV");
    expect(block.getAttribute("role")).toBeNull();
    expect(block.dataset.size).toBe("md");
    expect(block.dataset.tone).toBe("default");
    expect(q(".ow-empty-state__icon").tagName).toBe("SPAN");
    expect(q(".ow-empty-state__icon").getAttribute("aria-hidden")).toBe("true");
    expect(q(".ow-empty-state__title").tagName).toBe("P");
    expect(q(".ow-empty-state__description").tagName).toBe("P");
    const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(slots).toEqual([
      "empty-state",
      "empty-state-icon",
      "empty-state-title",
      "empty-state-description",
      "empty-state-actions",
    ]);
  });

  test("passes className, style, render, and ref through (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLDivElement>();
    const title = createRef<HTMLHeadingElement>();
    await render(
      <EmptyState.Root ref={ref} className="mine" style={{ marginInline: "3px" }} id="e">
        {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
        <EmptyState.Title ref={title} render={<h1 />}>
          Page not found
        </EmptyState.Title>
      </EmptyState.Root>,
    );
    const block = q(".ow-empty-state");
    expect(ref.current).toBe(block);
    expect(block.className).toBe("ow-empty-state ow-empty-state--md ow-empty-state--default mine");
    expect(block.style.marginInline).toBe("3px");
    expect(block.id).toBe("e");
    expect(title.current?.tagName).toBe("H1");
    expect(title.current?.className).toBe("ow-empty-state__title");
    expect(getComputedStyle(title.current as Element).marginTop).toBe("0px");
  });

  test("centers its parts on a faint tint of the text color, with no edge, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    await render(<Full />);
    const block = q(".ow-empty-state");
    const center = (el: Element) => box(el).left + box(el).width / 2;
    for (const selector of [".ow-empty-state__icon", ".ow-empty-state__title", "button"]) {
      expect(center(q(selector))).toBeCloseTo(center(block), 0);
    }
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const style = getComputedStyle(block);
      expect(style.backgroundColor).toBe(
        color("color-mix(in oklab, var(--ow-fg) 4%, transparent)"),
      );
      expect(style.borderTopWidth).toBe("0px");
      expect(style.boxShadow).toBe("none");
      expect(style.borderTopLeftRadius).toBe(resolve("border-top-left-radius", "var(--ow-radius)"));
      expect(getComputedStyle(q(".ow-empty-state__icon")).backgroundColor).toBe(
        color("color-mix(in oklab, var(--ow-fg) 8%, transparent)"),
      );
      expect(getComputedStyle(q(".ow-empty-state__icon")).color).toBe(color("var(--ow-muted)"));
      expect(getComputedStyle(q(".ow-empty-state__title")).color).toBe(color("var(--ow-fg)"));
      expect(getComputedStyle(q(".ow-empty-state__description")).color).toBe(
        color("var(--ow-muted)"),
      );
    }
  });

  test("sizes set the padding and the icon tile: 32, 40, and 48px", async () => {
    const sizes: EmptyStateSize[] = ["sm", "md", "lg"];
    const screen = await render(
      <div>
        {sizes.map((size) => (
          <Full key={size} size={size} />
        ))}
      </div>,
    );
    const blocks = [...screen.container.querySelectorAll<HTMLElement>(".ow-empty-state")];
    expect(blocks.map((el) => el.dataset.size)).toEqual(sizes);
    const tiles = blocks.map((el) => box(q(".ow-empty-state__icon", el)));
    expect(tiles.map((tile) => [tile.width, tile.height])).toEqual([
      [32, 32],
      [40, 40],
      [48, 48],
    ]);
    const glyphs = blocks.map((el) => box(q("svg", el)).width);
    expect(glyphs).toEqual([16, 20, 24]);
    expect(blocks.map((el) => getComputedStyle(el).paddingTop)).toEqual(["24px", "48px", "64px"]);
    // The Description sits 4px under the Title, the Actions a gap under the Description.
    for (const [i, gap] of [8, 12, 16].entries()) {
      const el = blocks[i] as HTMLElement;
      const title = box(q(".ow-empty-state__title", el));
      const description = box(q(".ow-empty-state__description", el));
      const actions = box(q(".ow-empty-state__actions", el));
      const icon = box(q(".ow-empty-state__icon", el));
      expect(description.top - title.bottom).toBeCloseTo(4, 1);
      expect(actions.top - description.bottom).toBeCloseTo(gap, 1);
      expect(title.top - icon.bottom).toBeCloseTo(gap, 1);
    }
  });

  test("a small one without a Description is a quiet one-liner", async () => {
    const screen = await render(
      <>
        <Full size="sm" description={false} />
        <Full size="sm" />
        <Full size="md" description={false} />
      </>,
    );
    const titles = [...screen.container.querySelectorAll(".ow-empty-state__title")].map((el) => {
      const style = getComputedStyle(el);
      return [style.color, style.fontWeight];
    });
    const muted = color("var(--ow-muted)");
    const fg = color("var(--ow-fg)");
    expect(titles).toEqual([
      [muted, "400"],
      [fg, "500"],
      [fg, "500"],
    ]);
  });

  test("the critical tone tints the icon and is an alert, unless another role is given", async () => {
    const screen = await render(
      <>
        <Full tone="critical" />
        <Full tone="critical" role="status" />
      </>,
    );
    const [alert, status] = [...screen.container.querySelectorAll<HTMLElement>(".ow-empty-state")];
    if (!alert || !status) throw new Error("no blocks");
    expect(alert.getAttribute("role")).toBe("alert");
    expect(alert.dataset.tone).toBe("critical");
    expect(alert.classList).toContain("ow-empty-state--critical");
    expect(status.getAttribute("role")).toBe("status");
    const icon = getComputedStyle(q(".ow-empty-state__icon", alert));
    expect(icon.color).toBe(color("var(--ow-critical)"));
    expect(icon.backgroundColor).toBe(
      color("color-mix(in oklab, var(--ow-critical) 12%, transparent)"),
    );
    // The text keeps its colors: the tone is not carried by color alone.
    expect(getComputedStyle(q(".ow-empty-state__title", alert)).color).toBe(color("var(--ow-fg)"));
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const screen = await render(
      <>
        <Full style={{ "--ow-fg": "rgb(255, 0, 0)" } as CSSProperties} />
        <Full />
      </>,
    );
    const [themed, other] = [...screen.container.querySelectorAll<HTMLElement>(".ow-empty-state")];
    if (!themed || !other) throw new Error("no blocks");
    expect(getComputedStyle(q(".ow-empty-state__title", themed)).color).toBe("rgb(255, 0, 0)");
    expect(getComputedStyle(q(".ow-empty-state__title", other)).color).toBe(color("var(--ow-fg)"));
  });

  test("keeps its area in forced colors (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    await render(<Full />);
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const style = getComputedStyle(q(".ow-empty-state"));
    expect(style.outlineWidth).toBe("1px");
    expect(style.outlineColor).not.toBe(getComputedStyle(document.body).backgroundColor);
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <Full />
        <Full size="sm" description={false} />
        <Full size="lg" tone="critical" />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await render(<Full />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});
