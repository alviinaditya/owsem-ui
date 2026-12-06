import { type CSSProperties, createRef, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { type ProgressStepStatus, ProgressSteps, type ProgressStepsOrientation } from "./index";

const root = document.documentElement;
const STATUSES: ProgressStepStatus[] = ["pending", "active", "done", "failed", "skipped"];

/** Resolves a color (e.g. `var(--ow-good)`) to its computed rgb() inside `scope`. */
function resolve(value: string, scope: Element = document.body): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  scope.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

const TINT: Record<ProgressStepStatus, string> = {
  pending: "color-mix(in oklab, var(--ow-fg) 8%, transparent)",
  active: "color-mix(in oklab, var(--ow-accent) 14%, transparent)",
  done: "color-mix(in oklab, var(--ow-good) 14%, transparent)",
  failed: "color-mix(in oklab, var(--ow-critical) 14%, transparent)",
  skipped: "color-mix(in oklab, var(--ow-fg) 5%, transparent)",
};

const INK: Record<ProgressStepStatus, string> = {
  pending: "var(--ow-muted)",
  active: "var(--ow-accent)",
  done: "var(--ow-good)",
  failed: "var(--ow-critical)",
  skipped: "var(--ow-muted)",
};

const LABEL: Record<ProgressStepStatus, string> = {
  pending: "var(--ow-muted)",
  active: "var(--ow-fg)",
  done: "var(--ow-fg)",
  failed: "var(--ow-critical)",
  skipped: "var(--ow-muted)",
};

function Steps({
  statuses = ["done", "active", "pending"],
  labels,
  status = false,
  orientation,
}: {
  statuses?: ProgressStepStatus[];
  labels?: Partial<Record<ProgressStepStatus, ReactNode>>;
  status?: boolean;
  orientation?: ProgressStepsOrientation;
}) {
  return (
    <ProgressSteps.Root
      aria-label="Install"
      statusLabels={labels}
      orientation={orientation}
      style={{ inlineSize: orientation === "horizontal" ? 480 : 360 }}
    >
      {statuses.map((one, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the steps are fixed
        <ProgressSteps.Item key={index} status={one}>
          <ProgressSteps.Marker />
          <ProgressSteps.Label>Step {index + 1}</ProgressSteps.Label>
          {status ? <ProgressSteps.Status /> : null}
          <ProgressSteps.Description>Note {index + 1}</ProgressSteps.Description>
        </ProgressSteps.Item>
      ))}
    </ProgressSteps.Root>
  );
}

async function mount(ui: ReactNode) {
  const screen = await render(ui);
  const all = (selector: string) => [...screen.container.querySelectorAll<HTMLElement>(selector)];
  return { screen, all, list: all(".ow-progress-steps")[0] as HTMLElement };
}

const shown = (item: Element) =>
  item.querySelector(".ow-progress-steps__marker-glyph[data-visible]") as HTMLElement;

describe("Progress Steps", () => {
  test("is an ordered list, named, with one item per step", async () => {
    const { list, all } = await mount(<Steps />);
    expect(list.tagName).toBe("OL");
    expect(list.getAttribute("aria-label")).toBe("Install");
    expect(all(".ow-progress-steps__item").map((item) => item.tagName)).toEqual(["LI", "LI", "LI"]);
  });

  test("the active step is the current step, and each item names its status", async () => {
    const { all } = await mount(<Steps statuses={STATUSES} />);
    const items = all(".ow-progress-steps__item");
    expect(items.map((item) => item.dataset.status)).toEqual(STATUSES);
    expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([
      null,
      "step",
      null,
      null,
      null,
    ]);
  });

  test("screen readers hear the status after the label, in English by default", async () => {
    const { all } = await mount(<Steps statuses={STATUSES} />);
    expect(all(".ow-progress-steps__label").map((label) => label.textContent)).toEqual([
      "Step 1, Pending",
      "Step 2, In progress",
      "Step 3, Done",
      "Step 4, Failed",
      "Step 5, Skipped",
    ]);
    // The words are there for screen readers only: a 1px clipped box.
    const hidden = all(".ow-progress-steps__label-status")[0] as HTMLElement;
    const style = getComputedStyle(hidden);
    expect(style.position).toBe("absolute");
    expect(hidden.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(style.clipPath).toBe("inset(50%)");
  });

  test("statusLabels localize the words; the ones left out stay English", async () => {
    const { all } = await mount(
      <Steps statuses={["done", "active"]} labels={{ done: "Selesai", active: "Berjalan" }} />,
    );
    expect(all(".ow-progress-steps__label-status").map((el) => el.textContent)).toEqual([
      ", Selesai",
      ", Berjalan",
    ]);
    const other = await mount(<Steps statuses={["failed"]} labels={{ done: "Selesai" }} />);
    expect(other.all(".ow-progress-steps__label-status")[0]?.textContent).toBe(", Failed");
  });

  test("Status shows the word at the end of the first line, hidden from screen readers", async () => {
    const { all } = await mount(
      <Steps statuses={["done", "failed"]} labels={{ done: "Selesai" }} status />,
    );
    const words = all(".ow-progress-steps__status");
    expect(words.map((el) => el.textContent)).toEqual(["Selesai", "Failed"]);
    expect(words.every((el) => el.getAttribute("aria-hidden") === "true")).toBe(true);
    const item = all(".ow-progress-steps__item")[0] as HTMLElement;
    const label = (
      item.querySelector(".ow-progress-steps__label") as Element
    ).getBoundingClientRect();
    const word = (words[0] as Element).getBoundingClientRect();
    expect(word.top).toBe(label.top);
    expect(Math.round(word.right)).toBe(Math.round(item.getBoundingClientRect().right));
    // Children of Status replace the word.
    const own = await mount(
      <ProgressSteps.Root>
        <ProgressSteps.Item status="done">
          <ProgressSteps.Label>A</ProgressSteps.Label>
          <ProgressSteps.Status>12 s</ProgressSteps.Status>
        </ProgressSteps.Item>
      </ProgressSteps.Root>,
    );
    expect(own.all(".ow-progress-steps__status")[0]?.textContent).toBe("12 s");
  });

  test("the marker is hidden from screen readers and shows its status's glyph alone", async () => {
    const { all } = await mount(<Steps statuses={STATUSES} />);
    for (const [index, marker] of all(".ow-progress-steps__marker").entries()) {
      expect(marker.getAttribute("aria-hidden")).toBe("true");
      expect(marker.dataset.status).toBe(STATUSES[index]);
      const glyphs = [...marker.querySelectorAll<HTMLElement>(".ow-progress-steps__marker-glyph")];
      expect(glyphs.map((glyph) => glyph.dataset.glyph)).toEqual(STATUSES);
      for (const glyph of glyphs) {
        const own = glyph.dataset.glyph === STATUSES[index];
        expect(glyph.hasAttribute("data-visible")).toBe(own);
        expect(getComputedStyle(glyph).opacity).toBe(own ? "1" : "0");
      }
    }
  });

  test("each glyph is a flat tint of its status with its mark in the status's tone, in light and dark", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const { all } = await mount(<Steps statuses={STATUSES} />);
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      for (const [index, item] of all(".ow-progress-steps__item").entries()) {
        const status = STATUSES[index] as ProgressStepStatus;
        const glyph = shown(item);
        const style = getComputedStyle(glyph);
        expect(style.backgroundColor).toBe(resolve(TINT[status]));
        expect(style.color).toBe(resolve(INK[status]));
        expect(style.borderTopLeftRadius).toBe("50%");
        expect(style.boxShadow).toBe("none");
        expect(glyph.getBoundingClientRect().width).toBe(20);
        const label = item.querySelector(".ow-progress-steps__label") as Element;
        expect(getComputedStyle(label).color).toBe(resolve(LABEL[status]));
        const description = item.querySelector(".ow-progress-steps__description") as Element;
        expect(getComputedStyle(description).color).toBe(resolve("var(--ow-muted)"));
      }
    }
  });

  test("the marker sits on the label's line; the description is under the label", async () => {
    const { all } = await mount(<Steps />);
    const item = all(".ow-progress-steps__item")[0] as HTMLElement;
    const box = (selector: string) =>
      (item.querySelector(selector) as Element).getBoundingClientRect();
    const marker = box(".ow-progress-steps__marker");
    const label = box(".ow-progress-steps__label");
    const description = box(".ow-progress-steps__description");
    expect(marker.top).toBe(label.top);
    expect(marker.height).toBe(label.height);
    expect(label.left).toBe(marker.right + 12);
    expect(description.left).toBe(label.left);
    expect(description.top).toBe(label.bottom + 2);
  });

  test("a hairline in --ow-line joins each marker to the next, 4px from each; the last has none", async () => {
    const { all } = await mount(<Steps />);
    const items = all(".ow-progress-steps__item");
    const markers = all(".ow-progress-steps__marker");
    const first = getComputedStyle(items[0] as Element, "::before");
    expect(first.borderLeftWidth).toBe("1px");
    expect(first.borderLeftColor).toBe(resolve("var(--ow-line)"));
    expect(first.width).toBe("0px");
    const top = (markers[0] as Element).getBoundingClientRect().bottom + 4;
    const bottom = (markers[1] as Element).getBoundingClientRect().top - 4;
    expect(Number.parseFloat(first.height)).toBeCloseTo(bottom - top, 0);
    expect(getComputedStyle(items[2] as Element, "::before").display).toBe("none");
  });

  test("right to left: the marker and its hairline are at the right", async () => {
    const { all } = await mount(
      <div dir="rtl">
        <Steps />
      </div>,
    );
    const item = all(".ow-progress-steps__item")[0] as HTMLElement;
    const marker = (
      item.querySelector(".ow-progress-steps__marker") as Element
    ).getBoundingClientRect();
    const label = (
      item.querySelector(".ow-progress-steps__label") as Element
    ).getBoundingClientRect();
    expect(marker.left).toBeGreaterThan(label.right);
    const line = getComputedStyle(item, "::before");
    expect(line.borderRightWidth).toBe("1px");
    expect(line.right).toBe("9.5px");
  });

  test("vertical by default; data-orientation is on the list and on each step", async () => {
    const { list, all } = await mount(<Steps />);
    expect(list.dataset.orientation).toBe("vertical");
    expect(all(".ow-progress-steps__item").map((item) => item.dataset.orientation)).toEqual([
      "vertical",
      "vertical",
      "vertical",
    ]);
    const side = await mount(<Steps orientation="horizontal" />);
    expect(side.list.dataset.orientation).toBe("horizontal");
    expect(
      side
        .all(".ow-progress-steps__item")
        .every((item) => item.dataset.orientation === "horizontal"),
    ).toBe(true);
  });

  test("horizontal: the steps share the width, their markers on one row", async () => {
    const { list, all } = await mount(<Steps orientation="horizontal" />);
    const box = list.getBoundingClientRect();
    const items = all(".ow-progress-steps__item").map((item) => item.getBoundingClientRect());
    for (const item of items) expect(item.width).toBeCloseTo(box.width / 3, 1);
    expect(items.map((item) => Math.round(item.top))).toEqual([
      Math.round(box.top),
      Math.round(box.top),
      Math.round(box.top),
    ]);
    const markers = all(".ow-progress-steps__marker").map((m) => m.getBoundingClientRect());
    expect(new Set(markers.map((m) => m.top)).size).toBe(1);
    expect((markers[0] as DOMRect).left).toBeLessThan((markers[1] as DOMRect).left);
    expect((markers[1] as DOMRect).left).toBeLessThan((markers[2] as DOMRect).left);
  });

  test("horizontal: the words are centered under the marker, the status word last", async () => {
    const { all } = await mount(<Steps orientation="horizontal" status />);
    const item = all(".ow-progress-steps__item")[0] as HTMLElement;
    const box = (selector: string) =>
      (item.querySelector(selector) as Element).getBoundingClientRect();
    const middle = (rect: DOMRect) => rect.left + rect.width / 2;
    const own = item.getBoundingClientRect();
    const marker = box(".ow-progress-steps__marker");
    const label = box(".ow-progress-steps__label");
    const description = box(".ow-progress-steps__description");
    const word = box(".ow-progress-steps__status");
    expect(marker.top).toBe(own.top);
    expect(middle(marker)).toBeCloseTo(middle(own), 0);
    expect(middle(label)).toBeCloseTo(middle(own), 0);
    expect(middle(description)).toBeCloseTo(middle(own), 0);
    expect(middle(word)).toBeCloseTo(middle(own), 0);
    expect(label.top).toBe(marker.bottom + 8);
    expect(description.top).toBe(label.bottom + 2);
    expect(word.top).toBe(description.bottom + 2);
    expect(
      getComputedStyle(item.querySelector(".ow-progress-steps__status") as Element).fontSize,
    ).toBe("13px");
  });

  test("horizontal: a long label wraps within its step", async () => {
    const { all } = await mount(
      <ProgressSteps.Root orientation="horizontal" style={{ inlineSize: 240 }}>
        <ProgressSteps.Item status="done">
          <ProgressSteps.Marker />
          <ProgressSteps.Label>Provisioningtheserverandeverythingelse</ProgressSteps.Label>
        </ProgressSteps.Item>
        <ProgressSteps.Item>
          <ProgressSteps.Marker />
          <ProgressSteps.Label>A label of several words that wraps</ProgressSteps.Label>
        </ProgressSteps.Item>
      </ProgressSteps.Root>,
    );
    for (const item of all(".ow-progress-steps__item")) {
      const own = item.getBoundingClientRect();
      const label = (
        item.querySelector(".ow-progress-steps__label") as Element
      ).getBoundingClientRect();
      expect(label.left).toBeGreaterThanOrEqual(own.left);
      expect(label.right).toBeLessThanOrEqual(own.right);
      expect(label.height).toBeGreaterThan(20);
    }
  });

  test("horizontal: the hairline runs at the markers' middle, 4px from each; the last has none", async () => {
    const { all } = await mount(<Steps orientation="horizontal" />);
    const items = all(".ow-progress-steps__item");
    const markers = all(".ow-progress-steps__marker").map((m) => m.getBoundingClientRect());
    const first = getComputedStyle(items[0] as Element, "::before");
    expect(first.borderTopWidth).toBe("1px");
    expect(first.borderTopColor).toBe(resolve("var(--ow-line)"));
    expect(first.borderLeftWidth).toBe("0px");
    expect(first.top).toBe("9.5px");
    const own = (items[0] as Element).getBoundingClientRect();
    const start = (markers[0] as DOMRect).right + 4;
    const end = (markers[1] as DOMRect).left - 4;
    expect(own.left + Number.parseFloat(first.left)).toBeCloseTo(start, 0);
    expect(Number.parseFloat(first.width)).toBeCloseTo(end - start, 0);
    expect(getComputedStyle(items[2] as Element, "::before").display).toBe("none");
  });

  test("horizontal, right to left: the first step is at the right, its hairline runs left", async () => {
    const { all } = await mount(
      <div dir="rtl">
        <Steps orientation="horizontal" />
      </div>,
    );
    const items = all(".ow-progress-steps__item");
    const markers = all(".ow-progress-steps__marker").map((m) => m.getBoundingClientRect());
    expect((markers[0] as DOMRect).left).toBeGreaterThan((markers[1] as DOMRect).left);
    const own = (items[0] as Element).getBoundingClientRect();
    const line = getComputedStyle(items[0] as Element, "::before");
    const start = (markers[0] as DOMRect).left - 4;
    const end = (markers[1] as DOMRect).right + 4;
    expect(own.right - Number.parseFloat(line.right)).toBeCloseTo(start, 0);
    expect(Number.parseFloat(line.width)).toBeCloseTo(start - end, 0);
  });

  test("a change of status cross-fades the glyphs from 0.95 on --ow-ease-out", async () => {
    const { all } = await mount(<Steps />);
    const glyph = all(".ow-progress-steps__marker-glyph")[0] as HTMLElement;
    const style = getComputedStyle(glyph);
    expect(style.transitionProperty).toBe("opacity, transform");
    expect(style.transitionDuration).toBe("0.2s, 0.2s");
    const probe = document.createElement("span");
    probe.style.transitionTimingFunction = "var(--ow-ease-out)";
    document.body.append(probe);
    const ease = getComputedStyle(probe).transitionTimingFunction;
    probe.remove();
    expect(style.transitionTimingFunction).toBe(`${ease}, ${ease}`);
    expect(style.willChange).toBe("transform");
    const hidden = all(".ow-progress-steps__item")[0]?.querySelector(
      ".ow-progress-steps__marker-glyph:not([data-visible])",
    ) as Element;
    expect(getComputedStyle(hidden).transform).toBe("matrix(0.95, 0, 0, 0.95, 0, 0)");
    expect(getComputedStyle(shown(all(".ow-progress-steps__item")[0] as Element)).transform).toBe(
      "none",
    );
  });

  test("a step that finishes swaps its glyph, its status words, and the current step", async () => {
    const { screen, all } = await mount(<Steps statuses={["active", "pending"]} />);
    await screen.rerender(<Steps statuses={["done", "active"]} />);
    const items = all(".ow-progress-steps__item");
    expect(shown(items[0] as Element).dataset.glyph).toBe("done");
    expect(shown(items[1] as Element).dataset.glyph).toBe("active");
    expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([null, "step"]);
    expect(items[0]?.querySelector(".ow-progress-steps__label-status")?.textContent).toBe(", Done");
  });

  test("the active arc turns, and only while a step is active", async () => {
    const { all } = await mount(<Steps statuses={STATUSES} />);
    const names = document.getAnimations().map((a) => (a as CSSAnimation).animationName);
    expect(names).toEqual(["ow-progress-steps-spin"]);
    const svg = shown(all(".ow-progress-steps__item")[1] as Element).querySelector("svg");
    expect(getComputedStyle(svg as Element).animationName).toBe("ow-progress-steps-spin");
    expect(getComputedStyle(svg as Element).animationDuration).toBe("0.8s");
  });

  test("reduced motion stops the arc and the scale; the cross-fade stays", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { all } = await mount(<Steps statuses={STATUSES} />);
    expect(document.getAnimations()).toHaveLength(0);
    const glyphs = all(".ow-progress-steps__marker-glyph");
    expect(glyphs.every((glyph) => getComputedStyle(glyph).transform === "none")).toBe(true);
    expect(getComputedStyle(glyphs[0] as Element).transitionProperty).toContain("opacity");
  });

  test("idle: nothing runs without an active step, after a change too", async () => {
    const screen = await render(<Steps statuses={["done", "pending"]} />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
    await screen.rerender(<Steps statuses={["done", "failed"]} />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("idle with an active step: the arc is the only motion, and no rAF runs", async () => {
    await render(<Steps statuses={["done", "active", "pending"]} />);
    expect(await measureIdle(500)).toEqual({
      rafCalls: 0,
      runningAnimations: ["ow-progress-steps-spin"],
    });
  });

  test("idle with an active step under reduced motion: nothing runs", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    await render(<Steps statuses={["done", "active", "pending"]} />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("forced colors: the hairline and each glyph's edge stay", async () => {
    onTestFinished(() => commands.setForcedColors("none"));
    const { all } = await mount(<Steps />);
    await commands.setForcedColors("active");
    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    const page = getComputedStyle(document.body).backgroundColor;
    const line = getComputedStyle(all(".ow-progress-steps__item")[0] as Element, "::before");
    expect(line.borderLeftWidth).toBe("1px");
    expect(line.borderLeftColor).not.toBe(page);
    const glyph = getComputedStyle(shown(all(".ow-progress-steps__item")[0] as Element));
    expect(glyph.outlineWidth).toBe("1px");
    expect(glyph.outlineColor).not.toBe(page);
  });

  test("passes className, style, render, and ref through on every part", async () => {
    const refs = {
      root: createRef<HTMLOListElement>(),
      item: createRef<HTMLLIElement>(),
      marker: createRef<HTMLSpanElement>(),
      label: createRef<HTMLDivElement>(),
      description: createRef<HTMLDivElement>(),
      status: createRef<HTMLSpanElement>(),
    };
    const { list } = await mount(
      <ProgressSteps.Root ref={refs.root} className="mine" style={{ marginInline: "3px" }}>
        <ProgressSteps.Item ref={refs.item} className="mine" status="active" id="i">
          <ProgressSteps.Marker ref={refs.marker} className="mine" />
          <ProgressSteps.Label ref={refs.label} className="mine" render={<span />}>
            A
          </ProgressSteps.Label>
          <ProgressSteps.Status ref={refs.status} className="mine" />
          <ProgressSteps.Description ref={refs.description} className="mine" render={<p />}>
            B
          </ProgressSteps.Description>
        </ProgressSteps.Item>
      </ProgressSteps.Root>,
    );
    expect(refs.root.current).toBe(list);
    expect(list.className).toBe("ow-progress-steps mine");
    expect(list.style.marginInline).toBe("3px");
    expect(refs.item.current?.id).toBe("i");
    expect(refs.item.current?.className).toBe("ow-progress-steps__item mine");
    expect(refs.marker.current?.className).toBe("ow-progress-steps__marker mine");
    expect(refs.label.current?.tagName).toBe("SPAN");
    expect(refs.label.current?.className).toBe("ow-progress-steps__label mine");
    expect(refs.description.current?.tagName).toBe("P");
    expect(refs.status.current?.className).toBe("ow-progress-steps__status mine");
  });

  test("an aria-current of yours wins", async () => {
    const { all } = await mount(
      <ProgressSteps.Root>
        <ProgressSteps.Item status="active" aria-current={false}>
          <ProgressSteps.Label>A</ProgressSteps.Label>
        </ProgressSteps.Item>
      </ProgressSteps.Root>,
    );
    expect(all(".ow-progress-steps__item")[0]?.getAttribute("aria-current")).toBe("false");
  });

  test("a theme token set on a list changes it alone (TK-9)", async () => {
    const { all } = await mount(
      <>
        <Steps statuses={["done"]} />
        <div style={{ "--ow-good": "rgb(255, 0, 0)" } as CSSProperties}>
          <Steps statuses={["done"]} />
        </div>
      </>,
    );
    const [plain, mine] = all(".ow-progress-steps__item").map(
      (item) => getComputedStyle(shown(item)).color,
    );
    expect(mine).toBe("rgb(255, 0, 0)");
    expect(plain).toBe(resolve("var(--ow-good)"));
  });

  test("renders on the server, without warnings", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => errors.mockRestore());
    const html = renderToString(<Steps statuses={["done", "active"]} status />);
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("ow-progress-steps__marker-glyph");
    expect(html).toContain("In progress");
    expect(errors).not.toHaveBeenCalled();
  });

  test("has no axe violations in light and dark, in every status", async () => {
    onTestFinished(() => {
      delete root.dataset.theme;
    });
    const screen = await render(
      <main>
        <Steps statuses={STATUSES} status />
        <Steps statuses={STATUSES} status orientation="horizontal" />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      root.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });
});

test("every part has its data-slot", async () => {
  const { screen } = await mount(<Steps statuses={["done"]} status />);
  const slots = [...screen.container.querySelectorAll("[data-slot]")].map((el) =>
    el.getAttribute("data-slot"),
  );
  expect(slots).toEqual([
    "progress-steps",
    "progress-steps-item",
    "progress-steps-marker",
    "progress-steps-label",
    "progress-steps-status",
    "progress-steps-description",
  ]);
});
