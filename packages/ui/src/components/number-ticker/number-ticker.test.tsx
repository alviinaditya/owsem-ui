import { type CSSProperties, createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, onTestFinished, test } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { NumberTicker, type NumberTickerProps } from "./index";
import { format, lapsFor } from "./number-ticker-format";

// Two frames: a change after a paint, as a visitor's would be.
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const painted = async () => {
  await frame();
  await frame();
};

type Props = Omit<NumberTickerProps, "value">;

async function mount(value: number, props: Props = {}) {
  const screen = await render(<NumberTicker value={value} locale="en-US" {...props} />);
  await painted();
  const root = screen.container.querySelector<HTMLElement>(".ow-number-ticker");
  if (!root) throw new Error("not mounted");
  const show = (next: number, more: Props = props) =>
    screen.rerender(<NumberTicker value={next} locale="en-US" {...more} />);
  return { screen, root, show };
}

const digits = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>(".ow-number-ticker__digit"),
];
const strip = (digit: Element) => digit.querySelector<HTMLElement>(".ow-number-ticker__strip");

/** What the columns show: each digit's target entry, each text slot's text, leaving slots left out. */
const shown = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>(".ow-number-ticker__digit, .ow-number-ticker__symbol")]
    .filter((slot) => !slot.hasAttribute("data-ending-style"))
    .map((slot) =>
      slot.classList.contains("ow-number-ticker__digit")
        ? slot.querySelector("[data-to]")?.textContent
        : slot.querySelector(".ow-number-ticker__symbol-text")?.textContent,
    )
    .join("");

const reading = (root: Element) => root.querySelector(".ow-number-ticker__text")?.textContent;

const transitions = (el: Element) =>
  el
    .getAnimations()
    .filter((a): a is CSSTransition => a instanceof CSSTransition)
    .map((a) => a.transitionProperty)
    .sort();

describe("format", () => {
  test("splits a number into digits keyed by their place, and text keyed by type and count", () => {
    const { text, tokens } = format(-1234.5, "en-US", { style: "currency", currency: "USD" });
    expect(text).toBe("-$1,234.50");
    expect(tokens.map((token) => token.key)).toEqual([
      "minusSign:0",
      "currency:0",
      "d3",
      "group:0",
      "d2",
      "d1",
      "d0",
      "decimal:0",
      "d-1",
      "d-2",
    ]);
    expect(tokens.filter((token) => token.digit !== null).map((token) => token.rank)).toEqual([
      5, 4, 3, 2, 1, 0,
    ]);
    // Digits and their separators are the run that reads left to right.
    expect(tokens.map((token) => token.numeric)).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  test("keeps a currency's letters as one slot, under one key whatever the sign", () => {
    const idr = format(5, "id-ID", { style: "currency", currency: "IDR" });
    const usd = format(5, "en-US", { style: "currency", currency: "USD" });
    expect(idr.tokens.find((t) => t.key === "currency:0")?.text).toBe("Rp");
    expect(usd.tokens.find((t) => t.key === "currency:0")?.text).toBe("$");
  });

  test("takes the digits of the locale's numbering system", () => {
    const { glyphs, tokens } = format(42, "ar-EG");
    expect(glyphs[4]).toBe("٤");
    expect(tokens.filter((token) => token.digit !== null).map((token) => token.digit)).toEqual([
      4, 2,
    ]);
  });

  test("shows a number that is not finite as text", () => {
    const { text, tokens } = format(Number.NaN, "en-US");
    expect(text).toBe("NaN");
    expect(tokens.every((token) => token.digit === null)).toBe(true);
  });

  test("laps: none for a small step, more for a lower digit on a big jump, never over two", () => {
    expect(lapsFor(0, 1)).toBe(0);
    expect(lapsFor(0, 99)).toBe(0);
    expect(lapsFor(0, 100)).toBe(1);
    expect(lapsFor(0, 1000)).toBe(2);
    expect(lapsFor(3, 1000)).toBe(0);
    expect(lapsFor(0, 1e9)).toBe(2);
    expect(lapsFor(0, 0)).toBe(0);
  });
});

describe("Number Ticker", () => {
  test("renders the number on the page, and animates nothing on the first render", async () => {
    const { root } = await mount(1284);
    expect(root.tagName).toBe("SPAN");
    expect(root.className).toBe("ow-number-ticker");
    expect(reading(root)).toBe("1,284");
    expect(shown(root)).toBe("1,284");
    expect(digits(root)).toHaveLength(4);
    // One entry in each column at rest.
    for (const digit of digits(root)) {
      expect(digit.querySelectorAll(".ow-number-ticker__entry")).toHaveLength(1);
    }
    expect(document.getAnimations()).toEqual([]);
  });

  test("passes className, style, other props, and ref through, and render swaps the element", async () => {
    const ref = createRef<HTMLElement>();
    const screen = await render(
      <NumberTicker
        ref={ref}
        value={7}
        className="mine"
        style={{ color: "red" }}
        data-test=""
        render={<strong />}
      />,
    );
    const root = screen.container.querySelector<HTMLElement>("[data-test]");
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("STRONG");
    expect(root?.className).toBe("ow-number-ticker mine");
    expect(root?.style.color).toBe("red");
  });

  test("is text: inline, with the context's font and tabular figures", async () => {
    const { root } = await mount(1284, { style: { fontSize: "30px" } });
    const style = getComputedStyle(root);
    expect(style.display).toBe("inline");
    expect(style.fontVariantNumeric).toBe("tabular-nums");
    expect(style.fontSize).toBe("30px");
  });

  test("renders on the server as it hydrates: the text, no states", () => {
    const html = renderToString(<NumberTicker value={1234} locale="en-US" />);
    expect(html).toContain(">1,234</span>");
    expect(html).not.toContain("data-starting-style");
    expect(html).not.toContain("data-ending-style");
    expect(html).not.toContain("data-moving");
    expect(html).toContain('aria-hidden="true"');
  });

  test("with from, the server shows it and the reading is the final value", () => {
    const html = renderToString(<NumberTicker value={1234} from={0} locale="en-US" />);
    expect(html).toContain(">1,234</span>");
    expect(html.match(/ow-number-ticker__digit/g)).toHaveLength(1);
  });

  test("hides the columns from assistive technology and reads the final value once", async () => {
    const { root, show } = await mount(99);
    const visual = root.querySelector(".ow-number-ticker__text")?.nextElementSibling;
    expect(visual?.getAttribute("aria-hidden")).toBe("true");
    await show(1000);
    // At once: not the numbers in between, and not after the roll.
    expect(reading(root)).toBe("1,000");
    expect(root.hasAttribute("aria-live")).toBe(false);
  });

  test("a step turns only the digit that changes", async () => {
    const { root, show } = await mount(1234);
    await show(1235);
    const moving = digits(root).map((digit) => digit.querySelector("[data-moving]") !== null);
    expect(moving).toEqual([false, false, false, true]);
    const last = digits(root)[3] as HTMLElement;
    expect(transitions(strip(last) as Element)).toEqual(["transform"]);
    // 4 to 5 goes up through the digits between, here none: the column is 3 to 6.
    expect(shown(root)).toBe("1,235");
    await settle();
    await expect.poll(() => root.querySelectorAll(".ow-number-ticker__entry").length).toBe(4);
    expect(root.querySelector("[data-moving]")).toBeNull();
    expect(shown(root)).toBe("1,235");
  });

  test("rolls up when the value grows and down when it shrinks, through the digits between", async () => {
    const { root, show } = await mount(2);
    await show(6);
    const entries = () =>
      [...root.querySelectorAll(".ow-number-ticker__entry")].map((entry) => entry.textContent);
    expect(entries()).toEqual(["1", "2", "3", "4", "5", "6", "7"]);
    await settle();
    await show(1);
    expect(entries()).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"].slice(0, 8).slice(0, 8));
  });

  test("a digit that wraps keeps going the same way: 9 to 0 when growing", async () => {
    const { root, show } = await mount(9);
    await show(10);
    const first = digits(root).find((digit) => digit.textContent?.includes("0"));
    expect(first).toBeDefined();
    const entries = [...root.querySelectorAll(".ow-number-ticker__entry")]
      .map((entry) => entry.textContent)
      .join("");
    expect(entries).toContain("890");
    await settle();
  });

  test("a big jump turns the lower digits extra laps, at most two", async () => {
    const { root, show } = await mount(1234);
    await show(250001);
    const laps = digits(root).map((digit) =>
      Number((digit as HTMLElement).style.getPropertyValue("--_laps")),
    );
    expect(Math.max(...laps)).toBeLessThanOrEqual(2);
    // The units turn the most; a digit of the highest place turns none.
    expect(laps.at(-1)).toBe(2);
    expect(laps[0]).toBe(0);
    await settle();
    expect(shown(root)).toBe("250,001");
  });

  test("a digit that appears grows in, and one that goes shrinks out and is removed", async () => {
    const { root, show } = await mount(99);
    await show(100);
    const entering = digits(root).filter((digit) => digit.hasAttribute("data-starting-style"));
    // The starting style is applied before it comes off, so the slot transitions in.
    expect(entering).toHaveLength(0);
    expect(digits(root)).toHaveLength(3);
    const grown = digits(root)[0] as HTMLElement;
    expect(transitions(grown)).toEqual(["grid-template-columns", "opacity"]);
    await settle();
    expect(shown(root)).toBe("100");

    await show(99);
    const leaving = root.querySelector("[data-ending-style]");
    expect(leaving).not.toBeNull();
    expect(transitions(leaving as Element)).toEqual(["grid-template-columns", "opacity"]);
    expect(shown(root)).toBe("99");
    await settle();
    await expect.poll(() => digits(root).length).toBe(2);
  });

  test("separators appear and go with the digits, and a minus enters", async () => {
    const { root, show } = await mount(999);
    await show(1000);
    expect(root.querySelectorAll(".ow-number-ticker__symbol")).toHaveLength(1);
    await settle();
    await show(-1000);
    expect(shown(root)).toBe("-1,000");
    await settle();
    await show(5);
    await settle();
    await expect.poll(() => root.querySelectorAll(".ow-number-ticker__symbol").length).toBe(0);
    expect(shown(root)).toBe("5");
  });

  test("text that changes crossfades in its place: the new over the old, then one", async () => {
    const usd = { style: "currency", currency: "USD" } as const;
    const eur = { style: "currency", currency: "EUR" } as const;
    const { root, show } = await mount(5, { format: usd });
    await show(5, { format: eur });
    const symbol = root.querySelector(".ow-number-ticker__symbol") as HTMLElement;
    const texts = [...symbol.children].map((child) => child.textContent);
    expect(texts).toEqual(["€", "$"]);
    expect(symbol.querySelector("[data-entering]")?.textContent).toBe("€");
    // The currency sign and the decimal point: no slot is added.
    expect(root.querySelectorAll(".ow-number-ticker__symbol")).toHaveLength(2);
    await settle();
    await expect.poll(() => symbol.children.length).toBe(1);
    expect(symbol.textContent).toBe("€");
  });

  test("a change mid-roll turns the column on toward the new digit", async () => {
    const { root, show } = await mount(0, {
      style: { "--ow-spring-travel-duration": "1000ms" } as CSSProperties,
    });
    await show(5);
    await new Promise((resolve) => setTimeout(resolve, 150));
    await show(2);
    expect(shown(root)).toBe("2");
    await settle();
    expect(shown(root)).toBe("2");
    expect(root.querySelectorAll(".ow-number-ticker__entry")).toHaveLength(1);
  });

  test("moves on the travel spring and its duration, scaled by the motion scale (TK-9)", async () => {
    const { root, show } = await mount(1, {
      style: { "--ow-motion-scale": "0.5" } as CSSProperties,
    });
    await show(2);
    const column = strip(digits(root)[0] as Element) as HTMLElement;
    const duration = Number.parseFloat(
      getComputedStyle(root).getPropertyValue("--ow-spring-travel-duration"),
    );
    expect(Number.parseFloat(getComputedStyle(column).transitionDuration) * 1000).toBeCloseTo(
      duration * 0.5,
      0,
    );
    expect(getComputedStyle(column).willChange).toBe("transform");
    await settle();
  });

  test("higher digits turn a beat after lower ones", async () => {
    const { root, show } = await mount(11);
    await show(22);
    const [tens, units] = digits(root).map((digit) =>
      Number.parseFloat(getComputedStyle(strip(digit) as Element).transitionDelay),
    ) as [number, number];
    expect(units).toBe(0);
    expect(tens).toBeGreaterThan(units);
    await settle();
  });

  test("at motion scale 0 a digit changes at once", async () => {
    const { root, show } = await mount(1, { style: { "--ow-motion-scale": "0" } as CSSProperties });
    await show(2);
    expect(document.getAnimations()).toEqual([]);
    await expect.poll(() => root.querySelectorAll(".ow-number-ticker__entry").length).toBe(1);
    expect(shown(root)).toBe("2");
  });

  test("with reduced motion, the new digit fades in over the old one and nothing travels (FR-20)", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { root, show } = await mount(1234);
    await show(1239);
    const column = strip(digits(root)[3] as Element) as HTMLElement;
    expect(getComputedStyle(column).transform).toBe("none");
    expect(getComputedStyle(column).transitionDuration).toBe("0s");
    const animations = root
      .getAnimations({ subtree: true })
      .filter((a): a is CSSAnimation => a instanceof CSSAnimation)
      .map((a) => a.animationName)
      .sort();
    expect(animations).toEqual(["ow-number-ticker-in", "ow-number-ticker-out"]);
    // No spin: the old and the new entry, and no digits between.
    const visible = [
      ...(digits(root)[3]?.querySelectorAll(".ow-number-ticker__entry") ?? []),
    ].filter((entry) => getComputedStyle(entry).display !== "none");
    expect(visible).toHaveLength(2);
    await settle({ maxMs: 1000 });
    expect(shown(root)).toBe("1,239");
    expect(root.querySelectorAll(".ow-number-ticker__entry")).toHaveLength(4);
  });

  test("with reduced motion, a slot fades without growing", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const { root, show } = await mount(99);
    await show(100);
    const grown = digits(root)[0] as HTMLElement;
    expect(transitions(grown)).toEqual(["opacity"]);
    await settle({ maxMs: 1000 });
  });

  test("a digit has the width of a 0 and the height of the line, so the text does not move", async () => {
    const screen = await render(
      <p style={{ fontSize: 20, lineHeight: "30px" }}>
        before <NumberTicker value={1234} locale="en-US" /> after
      </p>,
    );
    await painted();
    const p = screen.container.querySelector("p") as HTMLElement;
    const root = p.querySelector(".ow-number-ticker") as HTMLElement;
    const before = p.getBoundingClientRect().height;
    for (const digit of digits(root)) {
      expect(digit.getBoundingClientRect().height).toBeCloseTo(30, 0);
    }
    const widths = new Set(
      digits(root).map((digit) => Math.round(digit.getBoundingClientRect().width)),
    );
    expect(widths.size).toBe(1);
    expect(before).toBeCloseTo(30, 0);
  });

  test("sits on the text's baseline", async () => {
    const screen = await render(
      <p style={{ fontSize: 24, margin: 0 }}>
        <span data-before>Total</span> <NumberTicker value={1284} locale="en-US" />
      </p>,
    );
    await painted();
    const p = screen.container.querySelector("p") as HTMLElement;
    const baseline = (el: Element) => {
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      el.append(probe);
      const y = probe.getBoundingClientRect().bottom;
      probe.remove();
      return y;
    };
    const text = p.querySelector("[data-before]") as HTMLElement;
    const digit = digits(p)[0] as HTMLElement;
    const sizer = digit.querySelector(".ow-number-ticker__sizer") as HTMLElement;
    const entry = digit.querySelector(".ow-number-ticker__entry") as HTMLElement;
    const lineTop = (el: Element) => el.getBoundingClientRect().top;
    expect(baseline(text)).toBeCloseTo(baseline(sizer), 0);
    expect(lineTop(entry)).toBeCloseTo(lineTop(sizer), 0);
  });

  /** The most a neighbour paints in the window's band at the end of a roll, 0 to 1. */
  async function neighbourPaint(
    fontFamily: string,
    lineHeight: number,
    fontSize: number,
    band?: string,
  ) {
    const baselineOf = (el: Element) => {
      const probe = document.createElement("span");
      probe.style.cssText = "display:inline-block;width:0;height:0";
      el.append(probe);
      const y = probe.getBoundingClientRect().bottom;
      probe.remove();
      return y;
    };
    const ticker = (value: number) => (
      <p style={{ fontFamily, fontSize, lineHeight, margin: 0 }}>
        <NumberTicker
          value={value}
          locale="en-US"
          style={
            {
              "--ow-spring-travel-duration": "100000ms",
              ...(band && { "--_band": band }),
            } as CSSProperties
          }
        />
      </p>
    );
    const screen = await render(ticker(0));
    onTestFinished(() => screen.unmount());
    await painted();
    await screen.rerender(ticker(5));
    await painted();
    const p = screen.container.querySelector("p") as HTMLElement;
    // The column is at its target and its neighbours are still there: the last frame of a roll.
    for (const animation of p.getAnimations({ subtree: true })) animation.finish();
    const digit = digits(p)[0] as HTMLElement;
    const box = (
      digit.querySelector(".ow-number-ticker__window") as HTMLElement
    ).getBoundingClientRect();
    const line = (
      digit.querySelector(".ow-number-ticker__sizer") as HTMLElement
    ).getBoundingClientRect();
    const context = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;
    context.font = `${fontSize}px ${fontFamily}`;
    const ink = (entry: Element) => {
      const glyph = context.measureText(entry.textContent ?? "");
      const base = baselineOf(entry);
      return [base - glyph.actualBoundingBoxAscent, base + glyph.actualBoundingBoxDescent] as const;
    };
    let worst = 0;
    for (const entry of digit.querySelectorAll(".ow-number-ticker__entry")) {
      if (entry.hasAttribute("data-to")) continue;
      const [top, bottom] = ink(entry);
      // The mask is 0 at the window's edge and 1 at the line: the deepest point of an overlap paints o / b.
      const above = Math.min(bottom, line.top) - Math.max(top, box.top);
      const below = Math.min(bottom, box.bottom) - Math.max(top, line.bottom);
      for (const [overlap, band] of [
        [above, line.top - box.top],
        [below, box.bottom - line.bottom],
      ] as const) {
        if (overlap > 0.5) worst = Math.max(worst, band > 0 ? Math.min(1, overlap / band) : 1);
      }
    }
    // The target digit is whole: the window never cuts it at rest.
    const [top, bottom] = ink(digit.querySelector("[data-to]") as Element);
    expect(top).toBeGreaterThanOrEqual(box.top);
    expect(bottom).toBeLessThanOrEqual(box.bottom);
    screen.unmount();
    await painted();
    return worst;
  }

  test("a neighbour paints almost nothing in the window's band as a column arrives", async () => {
    // Fonts whose digits sit close to the middle of the line; an off-center one keeps a faint sliver.
    const fonts = ["Arial, sans-serif", "Georgia, serif", "Times New Roman, serif"];
    for (const fontFamily of fonts) {
      for (const lineHeight of [1, 1.25, 1.6]) {
        for (const fontSize of [16, 72]) {
          const paint = await neighbourPaint(fontFamily, lineHeight, fontSize);
          expect(paint, `${fontFamily} ${lineHeight}/${fontSize}`).toBeLessThanOrEqual(0.12);
        }
      }
    }
  });

  test("count: runs through the values in between and ends on the value", async () => {
    const seen = new Set<string>();
    const { root, screen } = await (async () => {
      const screen = await render(
        <NumberTicker mode="count" from={0} value={5000} locale="en-US" />,
      );
      const root = screen.container.querySelector(".ow-number-ticker") as HTMLElement;
      return { screen, root };
    })();
    void screen;
    const watch = setInterval(() => seen.add(shown(root)), 16);
    await expect.poll(() => shown(root), { timeout: 5000 }).toBe("5,000");
    clearInterval(watch);
    expect(seen.size).toBeGreaterThan(3);
    expect(reading(root)).toBe("5,000");
    // Its digits step, they do not roll.
    expect(root.querySelector("[data-moving]")).toBeNull();
  });

  test("count: no frame loop at rest, and a new value counts on from where it is", async () => {
    const { root, show } = await mount(10, { mode: "count" });
    await settle();
    expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
    await show(900, { mode: "count" });
    await new Promise((resolve) => setTimeout(resolve, 100));
    await show(20, { mode: "count" });
    await expect.poll(() => shown(root), { timeout: 5000 }).toBe("20");
    await settle();
    expect(await measureIdle(500)).toEqual({ rafCalls: 0, runningAnimations: [] });
  });

  test("count: a fractional value never shows more fraction digits than it ends with", async () => {
    const { root } = await (async () => {
      const screen = await render(
        <NumberTicker
          mode="count"
          from={0}
          value={12.5}
          locale="en-US"
          format={{ maximumFractionDigits: 1 }}
        />,
      );
      return { root: screen.container.querySelector(".ow-number-ticker") as HTMLElement };
    })();
    const seen = new Set<string>();
    const watch = setInterval(() => seen.add(shown(root)), 16);
    await expect.poll(() => shown(root), { timeout: 5000 }).toBe("12.5");
    clearInterval(watch);
    for (const text of seen) expect(text).toMatch(/^\d+(\.\d)?$/);
  });

  test("with from, it starts there and rolls to the value", async () => {
    const screen = await render(<NumberTicker value={25} from={0} locale="en-US" />);
    const root = screen.container.querySelector(".ow-number-ticker") as HTMLElement;
    await expect.poll(() => shown(root), { timeout: 4000 }).toBe("25");
    expect(reading(root)).toBe("25");
    await settle();
  });

  test("digits and their separators read left to right, in a right-to-left page", async () => {
    const screen = await render(
      <div dir="rtl">
        <NumberTicker value={1234} locale="en-US" />
      </div>,
    );
    await painted();
    const root = screen.container.querySelector(".ow-number-ticker") as HTMLElement;
    const xs = digits(root).map((digit) => digit.getBoundingClientRect().left);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });

  test("has no axe violations, rolling and at rest, in a heading", async () => {
    const screen = await render(
      <h2>
        Join <NumberTicker value={12} locale="en-US" aria-live="polite" /> makers
      </h2>,
    );
    await painted();
    const heading = screen.container.querySelector("h2") as HTMLElement;
    expect(await axeReport(heading)).toEqual({ violations: [], contrastUnknown: [] });
    await screen.rerender(
      <h2>
        Join <NumberTicker value={130} locale="en-US" aria-live="polite" /> makers
      </h2>,
    );
    expect(await axeReport(heading)).toEqual({ violations: [], contrastUnknown: [] });
    await settle();
    expect(await axeReport(heading)).toEqual({ violations: [], contrastUnknown: [] });
  });

  test("runs no rAF and no animations when idle, after changes too", async () => {
    const { show } = await mount(1);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
    await show(1234);
    await show(99);
    await show(12);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

test("every part has its data-slot", async () => {
  const { root, show } = await mount(5, { format: { style: "currency", currency: "USD" } });
  await show(10);
  const slots = [root, ...root.querySelectorAll("[data-slot]")].map((node) =>
    node.getAttribute("data-slot"),
  );
  expect(root.getAttribute("data-slot")).toBe("number-ticker");
  expect(new Set(slots)).toEqual(
    new Set([
      "number-ticker",
      "number-ticker-text",
      "number-ticker-symbol",
      "number-ticker-digit",
      "number-ticker-entry",
    ]),
  );
});
