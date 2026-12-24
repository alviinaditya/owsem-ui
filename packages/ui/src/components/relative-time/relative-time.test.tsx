import { createRef } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { DAY } from "../../core/day";
import { RelativeTime } from "./index";
import { formatRelative, nextChange, type RelativeOptions } from "./relative-time-format";

const NOW = Date.parse("2026-12-25T12:00:00Z");
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const OPTIONS: RelativeOptions = {
  locale: "en-US",
  timeZone: "UTC",
  formatStyle: "long",
  absoluteAfter: 7 * DAY,
};
const say = (ago: number, options: Partial<RelativeOptions> = {}) =>
  formatRelative(NOW - ago, NOW, { ...OPTIONS, ...options });

/** An injected clock: Date and the timers move only when told. */
function useClock() {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(NOW);
}

const time = () => document.querySelector("time") as HTMLTimeElement;

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// First: axe waits on timers that the clock tests below fake.
describe("Relative Time accessibility", () => {
  test("has no axe violations", async () => {
    const screen = await render(
      <main>
        <RelativeTime date={NOW} now={NOW} />
      </main>,
    );
    expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
  });
});

describe("Relative Time format", () => {
  test("says seconds, minutes, hours, days, and then the date", () => {
    expect(say(0)).toBe("now");
    expect(say(38 * SECOND)).toBe("38 seconds ago");
    expect(say(38 * MINUTE + 59 * SECOND)).toBe("38 minutes ago");
    expect(say(5 * HOUR)).toBe("5 hours ago");
    expect(say(DAY)).toBe("yesterday");
    // 30 hours before noon is two calendar days back.
    expect(say(37 * HOUR)).toBe("2 days ago");
    expect(say(-2 * DAY)).toBe("in 2 days");
    expect(say(7 * DAY)).toBe("Dec 18");
    expect(say(400 * DAY)).toBe("Nov 20, 2025");
    expect(say(14 * DAY, { absoluteAfter: Number.POSITIVE_INFINITY })).toBe("2 weeks ago");
    expect(say(70 * DAY, { absoluteAfter: Number.POSITIVE_INFINITY })).toBe("2 months ago");
    expect(say(800 * DAY, { absoluteAfter: Number.POSITIVE_INFINITY })).toBe("2 years ago");
  });

  test("writes the locale's words, in three styles, with plain spaces", () => {
    expect(say(5 * MINUTE, { locale: "id-ID" })).toBe("5 menit yang lalu");
    expect(say(5 * MINUTE, { formatStyle: "short" })).toBe("5 min. ago");
    expect(say(5 * MINUTE, { formatStyle: "narrow" })).not.toMatch(/[\u2009\u202f]/);
  });

  test("the next change is where the text changes, past and ahead", () => {
    const agos = [
      0,
      1,
      999,
      SECOND,
      38 * SECOND,
      MINUTE,
      90 * SECOND,
      HOUR,
      5 * HOUR + 1,
      DAY + HOUR,
      6 * DAY,
      -1,
      -999,
      -SECOND,
      -38 * SECOND - 5,
      -MINUTE,
      -2 * HOUR - 7,
      -2 * DAY,
      -8 * DAY,
    ];
    for (const ago of agos) {
      const at = NOW - ago;
      const next = nextChange(at, NOW, OPTIONS);
      expect(next).toBeGreaterThan(NOW);
      // The same text up to the change; day-scale checks may come early and find none.
      const before = formatRelative(at, NOW, OPTIONS);
      expect(formatRelative(at, next - 1, OPTIONS)).toBe(before);
      if (Math.abs(ago) < DAY - HOUR) expect(formatRelative(at, next, OPTIONS)).not.toBe(before);
    }
    expect(nextChange(NOW - 8 * DAY, NOW, OPTIONS)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("Relative Time", () => {
  test("is a time element with the machine date, and the full date on hover", async () => {
    useClock();
    await render(<RelativeTime date={NOW - 38 * MINUTE} timeZone="UTC" />);
    expect(time().textContent).toBe("38 minutes ago");
    expect(time().dateTime).toBe("2026-12-25T11:22:00.000Z");
    expect(time().title).toContain("Friday, December 25, 2026");
    expect(time().title).toContain("UTC");
  });

  test("one timer serves the page, firing when a text changes", async () => {
    useClock();
    const set = vi.spyOn(globalThis, "setTimeout");
    const screen = await render(
      <>
        <RelativeTime date={NOW - 10 * SECOND} />
        <RelativeTime date={NOW - 5 * MINUTE} />
      </>,
    );
    const [a, b] = [...screen.container.querySelectorAll("time")];
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(SECOND);
    await expect.poll(() => a?.textContent).toBe("11 seconds ago");
    expect(b?.textContent).toBe("5 minutes ago");
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(MINUTE);
    await expect.poll(() => a?.textContent).toBe("1 minute ago");
    expect(b?.textContent).toBe("6 minutes ago");
    // In minutes now, it sleeps to the next one, not second by second.
    const delay = set.mock.calls.at(-1)?.[1] ?? 0;
    expect(delay).toBeGreaterThan(30 * SECOND);
    await screen.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  test("sleeps while the document is hidden, and catches up when shown", async () => {
    useClock();
    let hidden = false;
    vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
    const screen = await render(<RelativeTime date={NOW} />);
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(5 * MINUTE);
    expect(time().textContent).toBe("now");
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    await expect.poll(() => time().textContent).toBe("5 minutes ago");
    await screen.unmount();
  });

  test("a held now sets no timer and renders the same on the server", async () => {
    useClock();
    const ui = <RelativeTime date={NOW - HOUR} now={NOW} timeZone="UTC" />;
    expect(renderToString(ui)).toContain(">1 hour ago</time>");
    await render(ui);
    expect(time().textContent).toBe("1 hour ago");
    expect(vi.getTimerCount()).toBe(0);
  });

  test("hydrates the server's date without a warning, then turns relative", async () => {
    useClock();
    const ui = <RelativeTime date={NOW - 2 * HOUR} />;
    const html = renderToString(ui);
    expect(html).toContain(">Dec 25, 2026</time>");
    const host = document.createElement("div");
    host.innerHTML = html;
    document.body.append(host);
    const errors = vi.spyOn(console, "error");
    const recovered = vi.fn();
    const root = hydrateRoot(host, ui, { onRecoverableError: recovered });
    onTestFinished(() => {
      root.unmount();
      host.remove();
    });
    await expect.poll(() => host.textContent).toBe("2 hours ago");
    expect(errors).not.toHaveBeenCalled();
    expect(recovered).not.toHaveBeenCalled();
  });

  test("format writes the text, className, ref, style, and render reach the element", async () => {
    useClock();
    const ref = createRef<HTMLTimeElement>();
    await render(
      <RelativeTime
        ref={ref}
        date={new Date(NOW - MINUTE).toISOString()}
        format={(date, now) => `${(now.getTime() - date.getTime()) / 1000}s`}
        className="mine"
        style={{ color: "red" }}
        render={<span />}
      />,
    );
    expect(ref.current?.tagName).toBe("SPAN");
    expect(ref.current?.textContent).toBe("60s");
    expect(ref.current?.className).toBe("ow-relative-time mine");
    expect(ref.current?.style.color).toBe("red");
    expect(ref.current?.dataset.slot).toBe("relative-time");
  });

  test("an invalid date draws an empty element", async () => {
    await render(<RelativeTime date="nope" />);
    expect(time().textContent).toBe("");
    expect(time().hasAttribute("datetime")).toBe(false);
  });
});
