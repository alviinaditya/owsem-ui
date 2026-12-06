import { type CSSProperties, createRef } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Card } from "./index";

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

function Full({ action = true, ...props }: Card.Root.Props & { action?: boolean }) {
  return (
    <Card.Root style={{ inlineSize: 360 }} {...props}>
      <Card.Header>
        <Card.Title>Storage</Card.Title>
        <Card.Description>How much of the disk the app uses.</Card.Description>
        {action ? (
          <Card.Action>
            <button type="button">Manage</button>
          </Card.Action>
        ) : null}
      </Card.Header>
      <Card.Content>12 GB of 40 GB</Card.Content>
      <Card.Footer>Checked a minute ago</Card.Footer>
    </Card.Root>
  );
}

const box = (el: Element) => el.getBoundingClientRect();

describe("Card", () => {
  test("renders its parts with their elements, classes, and slots", async () => {
    const screen = await render(<Full />);
    const card = q(".ow-card");
    expect(card.tagName).toBe("DIV");
    expect(card.dataset.slot).toBe("card");
    expect(q(".ow-card__title").tagName).toBe("H3");
    expect(q(".ow-card__description").tagName).toBe("P");
    const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
      el.getAttribute("data-slot"),
    );
    expect(slots).toEqual([
      "card",
      "card-header",
      "card-title",
      "card-description",
      "card-action",
      "card-content",
      "card-footer",
    ]);
    await expect.element(screen.getByRole("heading", { level: 3, name: "Storage" })).toBeVisible();
  });

  test("passes className, style, render, and ref through on every part (FR-2, FR-5)", async () => {
    const ref = createRef<HTMLDivElement>();
    const title = createRef<HTMLHeadingElement>();
    await render(
      <Card.Root ref={ref} className="mine" style={{ marginInline: "3px" }} id="c">
        <Card.Header className="head">
          {/* biome-ignore lint/a11y/useHeadingContent: the Title fills it */}
          <Card.Title ref={title} render={<h2 />}>
            Title
          </Card.Title>
        </Card.Header>
      </Card.Root>,
    );
    const card = q(".ow-card");
    expect(ref.current).toBe(card);
    expect(card.className).toBe("ow-card ow-card--default ow-card--md mine");
    expect(card.style.marginInline).toBe("3px");
    expect(card.id).toBe("c");
    expect(q(".ow-card__header").className).toBe("ow-card__header head");
    expect(title.current?.tagName).toBe("H2");
    expect(title.current?.className).toBe("ow-card__title");
  });

  test("is a panel on the surface shadow with the theme's radius and no border, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    await render(<Full />);
    const card = q(".ow-card");
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      const style = getComputedStyle(card);
      expect(style.backgroundColor).toBe(color("var(--ow-panel)"));
      expect(style.boxShadow).toBe(resolve("box-shadow", "var(--ow-surface-shadow)"));
      expect(style.borderTopLeftRadius).toBe(resolve("border-top-left-radius", "var(--ow-radius)"));
      expect(style.borderTopWidth).toBe("0px");
      expect(style.color).toBe(color("var(--ow-fg)"));
      expect(getComputedStyle(q(".ow-card__description")).color).toBe(color("var(--ow-muted)"));
    }
  });

  test("the well variant is the well material, with no shadow", async () => {
    await render(<Full variant="well" />);
    const card = q(".ow-card");
    expect(card.dataset.variant).toBe("well");
    expect(card.classList).toContain("ow-card--well");
    const style = getComputedStyle(card);
    expect(style.backgroundColor).toBe(color("var(--ow-well-bg)"));
    expect(style.boxShadow).toBe("none");
  });

  test("sizes pad it by 16, 20, and 24px: the root at the top and bottom, each part at its sides", async () => {
    const screen = await render(
      <div>
        {(["sm", "md", "lg"] as const).map((size) => (
          <Full key={size} size={size} />
        ))}
      </div>,
    );
    const cards = [...screen.container.querySelectorAll<HTMLElement>(".ow-card")];
    expect(cards.map((card) => card.dataset.size)).toEqual(["sm", "md", "lg"]);
    for (const [i, pad] of [16, 20, 24].entries()) {
      const card = cards[i] as HTMLElement;
      const outer = box(card);
      const header = box(q(".ow-card__header", card));
      const footer = box(q(".ow-card__footer", card));
      const title = box(q(".ow-card__title", card));
      const content = q(".ow-card__content", card);
      expect(header.top - outer.top).toBeCloseTo(pad, 1);
      expect(outer.bottom - footer.bottom).toBeCloseTo(pad, 1);
      expect(title.left - outer.left).toBeCloseTo(pad, 1);
      expect(getComputedStyle(content).paddingInlineStart).toBe(`${pad}px`);
    }
  });

  test("anything put directly in the root runs to its sides", async () => {
    await render(
      <Card.Root style={{ inlineSize: 300 }}>
        <Card.Header>
          <Card.Title>Recent</Card.Title>
        </Card.Header>
        <ul style={{ margin: 0, padding: 0 }}>
          <li>One</li>
        </ul>
      </Card.Root>,
    );
    const list = box(q("ul"));
    expect(list.width).toBeCloseTo(300, 1);
  });

  test("an Action sits at the end of the header, centered on the Title's line, beside the Description", async () => {
    await render(<Full />);
    const header = box(q(".ow-card__header"));
    const action = box(q(".ow-card__action"));
    const title = box(q(".ow-card__title"));
    const description = box(q(".ow-card__description"));
    expect(header.right - action.right).toBeCloseTo(20, 1);
    expect((action.top + action.bottom) / 2).toBeCloseTo((title.top + title.bottom) / 2, 1);
    expect(description.right).toBeLessThanOrEqual(action.left - 16 + 0.5);
    // A small button does not push the Description down: it is 4px under the Title, as without one.
    expect(description.top - title.bottom).toBeCloseTo(4, 1);
  });

  test("without an Action the Title and Description take the whole header", async () => {
    await render(<Full action={false} />);
    const card = box(q(".ow-card"));
    expect(box(q(".ow-card__description")).width).toBeCloseTo(card.width - 40, 1);
  });

  test("rendered as a link it looks like the div, and hover changes the tone, not an edge", async () => {
    const screen = await render(
      <>
        <Full />
        <Full action={false} render={<a href="#storage" />} />
        <p>Away</p>
      </>,
    );
    const [plain, link] = [...screen.container.querySelectorAll<HTMLElement>(".ow-card")];
    if (!plain || !link) throw new Error("no cards");
    expect(link.tagName).toBe("A");
    const style = getComputedStyle(link);
    expect(style.textDecorationLine).toBe("none");
    expect(style.color).toBe(getComputedStyle(plain).color);
    expect(style.cursor).toBe("pointer");
    expect(box(link).width).toBeCloseTo(box(plain).width, 1);
    await userEvent.hover(screen.getByText("Away"));
    expect(getComputedStyle(link).backgroundImage).toBe("none");
    await userEvent.hover(link);
    expect(getComputedStyle(link).backgroundImage).toContain(color("var(--ow-hover)"));
    expect(getComputedStyle(link).boxShadow).toBe(getComputedStyle(plain).boxShadow);
    expect(getComputedStyle(link).borderTopWidth).toBe("0px");
    // A plain card does not react to the pointer.
    await userEvent.hover(plain);
    expect(getComputedStyle(plain).backgroundImage).toBe("none");
    await userEvent.unhover(plain);
  });

  test("rendered as a button it is as wide as the div, its text at the start", async () => {
    const screen = await render(
      <div style={{ inlineSize: 320 }}>
        <Card.Root>
          <Card.Content>Plain</Card.Content>
        </Card.Root>
        <Card.Root render={<button type="button" />}>
          <Card.Content>Button</Card.Content>
        </Card.Root>
      </div>,
    );
    const [plain, button] = [...screen.container.querySelectorAll<HTMLElement>(".ow-card")];
    if (!plain || !button) throw new Error("no cards");
    expect(button.tagName).toBe("BUTTON");
    expect(box(button).width).toBeCloseTo(box(plain).width, 1);
    expect(box(button).height).toBeCloseTo(box(plain).height, 1);
    expect(getComputedStyle(button).textAlign).toBe("start");
    expect(getComputedStyle(button).fontFamily).toBe(getComputedStyle(plain).fontFamily);
    expect(getComputedStyle(button).fontSize).toBe(getComputedStyle(plain).fontSize);
  });

  test("a focused link card shows a 2px focus ring outside it", async () => {
    const screen = await render(
      <Card.Root render={<a href="#x" />}>
        <Card.Content>Open</Card.Content>
      </Card.Root>,
    );
    await userEvent.tab();
    const link = screen.container.querySelector("a") as HTMLElement;
    expect(document.activeElement).toBe(link);
    const style = getComputedStyle(link);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineWidth).toBe("2px");
    expect(style.outlineOffset).toBe("2px");
    expect(style.outlineColor).toBe(color("var(--ow-focus)"));
  });

  test("a theme token set on it changes it alone (TK-9)", async () => {
    const screen = await render(
      <>
        <Card.Root style={{ "--ow-panel": "rgb(255, 0, 0)" } as CSSProperties} />
        <Card.Root />
      </>,
    );
    const [themed, other] = [...screen.container.querySelectorAll<HTMLElement>(".ow-card")];
    if (!themed || !other) throw new Error("no cards");
    expect(getComputedStyle(themed).backgroundColor).toBe("rgb(255, 0, 0)");
    expect(getComputedStyle(other).backgroundColor).toBe(color("var(--ow-panel)"));
  });

  test("keeps its edge in forced colors, and the focus ring is the highlight (DP-8)", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const screen = await render(
      <>
        <Full />
        <Card.Root render={<a href="#x" />}>
          <Card.Content>Open</Card.Content>
        </Card.Root>
      </>,
    );
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const style = getComputedStyle(q(".ow-card"));
    expect(style.outlineWidth).toBe("1px");
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineColor).not.toBe(getComputedStyle(document.body).backgroundColor);
    (screen.container.querySelector("a") as HTMLElement).focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    expect(getComputedStyle(screen.container.querySelector("a") as Element).outlineWidth).toBe(
      "2px",
    );
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <h2>Apps</h2>
        <Full />
        <Card.Root variant="well" render={<a href="#logs" />}>
          <Card.Header>
            <Card.Title>Logs</Card.Title>
            <Card.Description>The last day of output.</Card.Description>
          </Card.Header>
        </Card.Root>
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

/** A card in a sentence of other content keeps no stray margins from its elements. */
test("the Title and Description have no margins of their own but the gap under the Title", async () => {
  await render(<Full />);
  const title = getComputedStyle(q(".ow-card__title"));
  const description = getComputedStyle(q(".ow-card__description"));
  expect([title.marginTop, title.marginBottom]).toEqual(["0px", "0px"]);
  expect([description.marginTop, description.marginBottom]).toEqual(["4px", "0px"]);
});
