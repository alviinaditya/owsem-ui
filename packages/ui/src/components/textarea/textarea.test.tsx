import { createRef } from "react";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { Field } from "../field/index";
import { Textarea, textareaVariants } from "./index";

const root = document.documentElement;

async function mount(ui: Parameters<typeof render>[0]): Promise<HTMLTextAreaElement> {
  const screen = await render(ui);
  const area = screen.container.querySelector<HTMLTextAreaElement>("textarea");
  if (!area) throw new Error("no textarea");
  return area;
}

/** Resolves a value (e.g. `var(--ow-fg)`) to its computed color inside `scope`. */
function resolveColor(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const REST = "color-mix(in oklab, var(--ow-fg) 6%, transparent)";
const HOVER = "color-mix(in oklab, var(--ow-fg) 9%, transparent)";
const INVALID = "color-mix(in oklab, var(--ow-critical) 14%, transparent)";

const px = (value: string) => Number.parseFloat(value);
const lineHeight = (el: Element) => px(getComputedStyle(el).lineHeight);
const height = (el: Element) => el.getBoundingClientRect().height;

describe("Textarea", () => {
  test("sets several lines at 1.5, with the side padding of an Input", async () => {
    const area = await mount(<Textarea aria-label="A" />);
    const style = getComputedStyle(area);
    expect(lineHeight(area) / px(style.fontSize)).toBeCloseTo(1.5, 2);
    const one = document.createElement("input");
    one.className = "ow-input";
    document.body.append(one);
    onTestFinished(() => one.remove());
    expect(px(style.paddingLeft)).toBeCloseTo(px(getComputedStyle(one).paddingLeft), 1);
  });

  test("is a textarea with Input's classes and its own, that fills its parent", async () => {
    const area = await mount(
      <div style={{ inlineSize: 321 }}>
        <Textarea aria-label="Bio" />
      </div>,
    );
    expect(area.tagName).toBe("TEXTAREA");
    expect(area.className).toBe("ow-input ow-input--md ow-textarea");
    expect(area.dataset.slot).toBe("textarea");
    expect(area.dataset.size).toBe("md");
    expect(area.getBoundingClientRect().width).toBe(321);
    expect(area.rows).toBe(3);
    expect(textareaVariants({ size: "lg" })).toBe("ow-input ow-input--lg ow-textarea");
  });

  test("takes several lines, controlled and uncontrolled, and the ref is the textarea", async () => {
    const ref = createRef<HTMLTextAreaElement>();
    const changes: string[] = [];
    const area = await mount(
      <Textarea ref={ref} aria-label="Bio" onValueChange={(value) => changes.push(value)} />,
    );
    expect(ref.current).toBe(area);
    await userEvent.type(area, "one{Enter}two");
    expect(area.value).toBe("one\ntwo");
    expect(changes.at(-1)).toBe("one\ntwo");
  });

  test("sizes set the padding and the font, as Input's do", async () => {
    const screen = await render(
      <>
        <Textarea aria-label="S" size="sm" />
        <Textarea aria-label="M" />
        <Textarea aria-label="L" size="lg" />
      </>,
    );
    const [sm, md, lg] = [...screen.container.querySelectorAll("textarea")];
    if (!sm || !md || !lg) throw new Error("not rendered");
    expect(getComputedStyle(sm).fontSize).toBe("13px");
    expect(getComputedStyle(md).fontSize).toBe("14px");
    expect(getComputedStyle(lg).fontSize).toBe("16px");
    // As tall as three lines and the padding of an Input of the size (32, 40, 48 for one line).
    for (const [area, one] of [
      [sm, 32],
      [md, 40],
      [lg, 48],
    ] as const) {
      expect(height(area)).toBeCloseTo(one + 2 * lineHeight(area), 0);
    }
  });

  test("grows with its text from minRows, and stops at maxRows, where it scrolls", async () => {
    const area = await mount(<Textarea aria-label="Bio" minRows={2} maxRows={4} />);
    const lh = lineHeight(area);
    const empty = height(area);
    expect(area.rows).toBe(2);
    expect(empty).toBeCloseTo(40 + lh, 0);
    await userEvent.type(area, "1{Enter}2{Enter}3");
    expect(height(area)).toBeCloseTo(40 + 2 * lh, 0);
    await userEvent.type(area, "{Enter}4{Enter}5{Enter}6");
    expect(height(area)).toBeCloseTo(40 + 3 * lh, 0);
    expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);
  });

  test("resizes vertically by default, and a className changes it", async () => {
    const screen = await render(
      <>
        <Textarea aria-label="A" />
        <Textarea aria-label="B" className="fixed-size" style={{ resize: "none" }} />
      </>,
    );
    const [a, b] = [...screen.container.querySelectorAll("textarea")];
    if (!a || !b) throw new Error("not rendered");
    expect(getComputedStyle(a).resize).toBe("vertical");
    expect(getComputedStyle(b).resize).toBe("none");
    expect(b.classList.contains("fixed-size")).toBe(true);
  });

  test("has Input's tint, hover step, ring, and invalid tint", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <>
        <Textarea aria-label="Bio" />
        <Textarea aria-label="Bad" aria-invalid="true" />
        <p>Away</p>
      </>,
    );
    const [area, bad] = [...screen.container.querySelectorAll("textarea")];
    if (!area || !bad) throw new Error("not rendered");
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      await userEvent.hover(screen.getByText("Away"));
      expect(getComputedStyle(area).backgroundColor).toBe(resolveColor(REST));
      await userEvent.hover(area);
      expect(getComputedStyle(area).backgroundColor).toBe(resolveColor(HOVER));
      expect(getComputedStyle(bad).backgroundColor).toBe(resolveColor(INVALID));
    }
    await userEvent.hover(screen.getByText("Away"));
    area.focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await userEvent.tab();
    expect(document.activeElement).toBe(area);
    expect(getComputedStyle(area).outlineWidth).toBe("2px");
    expect(getComputedStyle(area).outlineColor).toBe(resolveColor("var(--ow-focus)"));
  });

  test("disabled fades it and read-only keeps the resting tint on hover", async () => {
    const screen = await render(
      <>
        <Textarea aria-label="Off" disabled />
        <Textarea aria-label="Read" readOnly defaultValue="Kept" />
      </>,
    );
    const [off, read] = [...screen.container.querySelectorAll("textarea")];
    if (!off || !read) throw new Error("not rendered");
    expect(getComputedStyle(off).opacity).toBe("0.5");
    expect(off.disabled).toBe(true);
    await userEvent.hover(read);
    expect(getComputedStyle(read).backgroundColor).toBe(resolveColor(REST));
  });

  test("in a Field: the label names it, the description describes it, and invalid shakes it", async () => {
    const screen = await render(
      <Field.Root
        validationMode="onChange"
        validate={(value) => (String(value).length > 3 ? "Too long" : null)}
      >
        <Field.Label>Bio</Field.Label>
        <Textarea />
        <Field.Description>A line or two.</Field.Description>
        <Field.Error />
      </Field.Root>,
    );
    const area = screen.getByRole("textbox", { name: "Bio" }).element() as HTMLTextAreaElement;
    expect(area.tagName).toBe("TEXTAREA");
    const described = () =>
      (area.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent)
        .join("|");
    expect(described()).toContain("A line or two.");
    await userEvent.click(screen.getByText("Bio"));
    expect(document.activeElement).toBe(area);
    await userEvent.type(area, "Too long");
    await expect.poll(() => area.hasAttribute("data-invalid")).toBe(true);
    expect(getComputedStyle(area).animationName).toBe("ow-input-shake");
    expect(described()).toContain("Too long");
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <label htmlFor="bio">Bio</label>
        <Textarea id="bio" placeholder="A line or two" />
        <Textarea aria-label="Note" aria-invalid="true" defaultValue="nope" />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("more contrast draws the edge", async () => {
    onTestFinished(() => commands.setContrast("no-preference"));
    const area = await mount(<Textarea aria-label="Bio" />);
    await commands.setContrast("more");
    expect(getComputedStyle(area).boxShadow).toBe(
      `${resolveColor("var(--ow-edge)")} 0px 0px 0px 1px inset`,
    );
  });

  test("runs no rAF and no animations when idle", async () => {
    await mount(<Textarea aria-label="Bio" defaultValue={"one\ntwo"} />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});
