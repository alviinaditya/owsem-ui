import { createRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, onTestFinished, test, vi } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { axeReport } from "../../../test/a11y.ts";
import { measureIdle, settle } from "../../../test/raf-counter.ts";
import { DAY } from "../../core/day";
import { byDay, dayLabel, entriesOf, nextPresence, type Presence } from "./activity-feed-days";
import { ActivityFeed } from "./index";

const NOW = Date.parse("2026-12-25T12:00:00Z");
const HOUR = 3_600_000;

interface Event {
  id: string;
  who: string;
  what: string;
  at: number;
  read?: boolean;
}
const EVENTS: Event[] = [
  { id: "a", who: "Sarah Lim", what: "moved Checkout flow to Review", at: NOW - HOUR },
  { id: "b", who: "Budi", what: "commented on Login bug", at: NOW - 2 * HOUR, read: true },
  { id: "c", who: "Ana Sari", what: "closed CSV export", at: NOW - DAY, read: true },
  { id: "d", who: "Budi", what: "opened Payment retries", at: NOW - 3 * DAY, read: true },
  { id: "e", who: "Ana Sari", what: "joined the project", at: NOW - 30 * DAY, read: true },
];

function item(event: Event) {
  return (
    <ActivityFeed.Item unread={!event.read}>
      <ActivityFeed.Avatar name={event.who} />
      <ActivityFeed.Content>
        {event.who} {event.what}
      </ActivityFeed.Content>
      <ActivityFeed.Time date={event.at} />
    </ActivityFeed.Item>
  );
}

function Feed(props: Partial<ActivityFeed.Root.Props<Event>>) {
  return <ActivityFeed.Root items={EVENTS} renderItem={item} now={NOW} timeZone="UTC" {...props} />;
}

const $$ = (slot: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`)];
const labels = () => $$("activity-feed-group-label").map((el) => el.textContent);
const items = () => $$("activity-feed-item");

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Activity Feed days", () => {
  test("names them Today, Yesterday, a weekday, then a date", () => {
    const label = (ago: number, locale = "en-US") => dayLabel(NOW - ago * DAY, NOW, locale, "UTC");
    expect([0, 1, 3, 7, 400].map((ago) => label(ago))).toEqual([
      "Today",
      "Yesterday",
      "Tuesday",
      "Dec 18",
      "Nov 20, 2025",
    ]);
    expect([0, 1, 3].map((ago) => label(ago, "id-ID"))).toEqual(["Hari ini", "Kemarin", "Selasa"]);
    expect(dayLabel(NOW, null, "en-US", "UTC")).toBe("Dec 25, 2026");
  });

  test("groups runs of the same calendar day in the zone", () => {
    const entries = [NOW, NOW - 13 * HOUR].map((at, i) => ({
      key: String(i),
      item: at,
      state: undefined,
    }));
    expect(byDay(entries, (at) => at, "UTC")).toHaveLength(2);
    expect(byDay(entries, (at) => at, "Asia/Jakarta")).toHaveLength(1);
  });

  test("keeps a leaving item where it was, and marks the new ones", () => {
    const before: Presence<string> = {
      keys: ["a", "b", "c"],
      items: ["a", "b", "c"],
      entering: new Set(),
      leaving: new Map(),
    };
    const after = nextPresence(before, ["n", "a", "c"], ["n", "a", "c"]);
    expect(entriesOf(after).map((e) => `${e.key}:${e.state}`)).toEqual([
      "n:entering",
      "a:undefined",
      "b:leaving",
      "c:undefined",
    ]);
  });
});

describe("Activity Feed", () => {
  test("is a list per day with headings, and nothing moves on mount", async () => {
    await render(<Feed />);
    expect(labels()).toEqual(["Today", "Yesterday", "Tuesday", "Nov 25"]);
    expect($$("activity-feed-list").map((list) => list.children.length)).toEqual([2, 1, 1, 1]);
    expect(items()[0]?.tagName).toBe("LI");
    expect(items()[0]?.hasAttribute("data-entering")).toBe(false);
    expect(items()[0]?.getAnimations({ subtree: true })).toEqual([]);
  });

  test("an item reads as a sentence, unread said first, its Avatar silent", async () => {
    const screen = await render(<Feed />);
    const [first, second] = items();
    expect(first?.hasAttribute("data-unread")).toBe(true);
    expect(first?.querySelector('[data-slot="activity-feed-avatar"]')?.textContent).toBe("SL");
    expect(
      first?.querySelector('[data-slot="activity-feed-avatar"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(first?.textContent).toContain("Unread: ");
    expect(second?.textContent).not.toContain("Unread");
    await expect.element(screen.getByRole("heading", { level: 3, name: "Today" })).toBeVisible();
  });

  test("groupBy false draws one list, and empty shows when there is nothing", async () => {
    const screen = await render(<Feed groupBy={false} />);
    expect(labels()).toEqual([]);
    expect($$("activity-feed-list")).toHaveLength(1);
    await screen.rerender(<Feed items={[]} empty={<p>Nothing yet</p>} />);
    await expect.element(screen.getByText("Nothing yet")).toBeVisible();
  });

  test("a new item arrives and a removed one leaves, then goes", async () => {
    const screen = await render(<Feed />);
    const added = { id: "n", who: "Budi", what: "started a sprint", at: NOW };
    await screen.rerender(<Feed items={[added, ...EVENTS.filter((e) => e.id !== "c")]} />);
    const [first] = items();
    expect(first?.hasAttribute("data-entering")).toBe(true);
    const leaving = items().find((el) => el.hasAttribute("data-leaving"));
    expect(leaving?.textContent).toContain("closed CSV export");
    expect(leaving?.inert).toBe(true);
    expect(labels()).toEqual(["Today", "Yesterday", "Tuesday", "Nov 25"]);
    for (const el of items()) for (const a of el.getAnimations()) a.finish();
    await expect.poll(() => items().length).toBe(5);
    expect(labels()).toEqual(["Today", "Tuesday", "Nov 25"]);
    await expect.poll(() => items()[0]?.hasAttribute("data-entering")).toBe(false);
  });

  test("the Link covers the item, and its actions stay reachable and pressable", async () => {
    const opened = vi.fn();
    const archived = vi.fn();
    const screen = await render(
      <ActivityFeed.Root now={NOW}>
        <ActivityFeed.List>
          <ActivityFeed.Item selected>
            <ActivityFeed.Avatar name="Budi" />
            <ActivityFeed.Content>
              <ActivityFeed.Link render={<button type="button" />} onClick={opened}>
                Budi commented
              </ActivityFeed.Link>
              <ActivityFeed.Excerpt>Looks good.</ActivityFeed.Excerpt>
            </ActivityFeed.Content>
            <ActivityFeed.Time date={NOW - HOUR} />
            <ActivityFeed.ItemActions>
              <button type="button" onClick={archived}>
                Archive
              </button>
            </ActivityFeed.ItemActions>
          </ActivityFeed.Item>
        </ActivityFeed.List>
      </ActivityFeed.Root>,
    );
    const link = screen.getByRole("button", { name: "Budi commented" });
    const actions = $$("activity-feed-actions")[0] as HTMLElement;
    expect(link.element().getAttribute("aria-current")).toBe("true");
    expect(getComputedStyle(actions).opacity).toBe("0");
    // A press on the excerpt is a press on the link over it.
    await userEvent.click($$("activity-feed-excerpt")[0] as HTMLElement, { force: true });
    expect(opened).toHaveBeenCalledTimes(1);
    (link.element() as HTMLElement).focus();
    // Finished, not waited for: a stalled frame must not fail it.
    await expect
      .poll(() => {
        for (const a of actions.getAnimations()) a.finish();
        return getComputedStyle(actions).opacity;
      })
      .toBe("1");
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("Archive");
    await userEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(archived).toHaveBeenCalledTimes(1);
    expect(opened).toHaveBeenCalledTimes(1);
  });

  test("labels, formatDay, renderDay, density, and every part takes ref and className", async () => {
    const root = createRef<HTMLDivElement>();
    const row = createRef<HTMLLIElement>();
    await render(
      <ActivityFeed.Root
        ref={root}
        className="a"
        density="compact"
        now={NOW}
        items={EVENTS.slice(0, 1)}
        labels={{ unread: "Belum dibaca" }}
        formatDay={() => "A day"}
        renderDay={({ label, children }) => (
          <ActivityFeed.Group className="g">
            {/* biome-ignore lint/a11y/useHeadingContent: render takes the children */}
            <ActivityFeed.GroupLabel className="h" render={<h2 />}>
              {label}
            </ActivityFeed.GroupLabel>
            <ActivityFeed.List className="l">{children}</ActivityFeed.List>
          </ActivityFeed.Group>
        )}
        renderItem={() => (
          <ActivityFeed.Item ref={row} unread className="i">
            <ActivityFeed.Avatar name="Budi" className="v" />
            <ActivityFeed.Content className="c">x</ActivityFeed.Content>
            <ActivityFeed.Time date={NOW - HOUR} className="t" />
          </ActivityFeed.Item>
        )}
      />,
    );
    expect(root.current?.dataset.density).toBe("compact");
    expect(root.current?.classList.contains("a")).toBe(true);
    expect(row.current?.textContent).toContain("Belum dibaca");
    for (const name of ["g", "h", "l", "i", "v", "c", "t"]) {
      expect(document.querySelector(`.${name}`)?.getAttribute("data-slot")).toMatch(
        /^activity-feed-/,
      );
    }
    expect(document.querySelector(".h")?.tagName).toBe("H2");
    expect(document.querySelector(".h")?.textContent).toBe("A day");
  });

  test("Today turns to Yesterday at midnight, by the clock", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(Date.parse("2026-12-25T23:59:00Z"));
    const screen = await render(<Feed now={undefined} items={EVENTS.slice(0, 1)} />);
    expect(labels()).toEqual(["Today"]);
    await vi.advanceTimersByTimeAsync(2 * 60_000);
    await expect.poll(labels).toEqual(["Yesterday"]);
    await screen.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  test("hydrates the server's dates without a warning", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    const ui = <Feed now={undefined} timeZone={undefined} />;
    const html = renderToString(ui);
    expect(html).toContain("Dec 25, 2026");
    expect(html).not.toContain("Today");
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
    await expect.poll(() => host.textContent).toContain("Today");
    expect(errors).not.toHaveBeenCalled();
    expect(recovered).not.toHaveBeenCalled();
  });

  test("keeps the order when filtered and shown again", async () => {
    function Filtered() {
      const [all, setAll] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setAll((v) => !v)}>
            Toggle
          </button>
          <Feed items={all ? EVENTS : EVENTS.filter((e) => e.who === "Budi")} />
        </>
      );
    }
    const screen = await render(<Filtered />);
    const toggle = screen.getByRole("button", { name: "Toggle" });
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    for (const el of items()) for (const a of el.getAnimations()) a.finish();
    await expect.poll(() => items().length).toBe(5);
    expect(
      items().map((el) => el.querySelector('[data-slot="activity-feed-content"]')?.textContent),
    ).toEqual(EVENTS.map((e) => `${e.who} ${e.what}`));
  });

  test("reduced motion only fades", async () => {
    onTestFinished(() => commands.setReducedMotion("no-preference"));
    await commands.setReducedMotion("reduce");
    const screen = await render(<Feed items={EVENTS.slice(1)} />);
    await screen.rerender(<Feed />);
    expect(getComputedStyle(items()[0] as HTMLElement).animationName).toBe(
      "ow-activity-feed-fade-in",
    );
  });

  test("has no axe violations in light and dark", async () => {
    onTestFinished(() => {
      delete document.documentElement.dataset.theme;
    });
    const screen = await render(
      <main>
        <Feed />
      </main>,
    );
    for (const theme of ["light", "dark"]) {
      document.documentElement.dataset.theme = theme;
      expect(await axeReport(screen.container)).toEqual({ violations: [], contrastUnknown: [] });
    }
  });

  test("runs no rAF and no animations when idle", async () => {
    await render(<Feed />);
    await settle();
    expect(await measureIdle()).toEqual({ rafCalls: 0, runningAnimations: [] });
  });
});

const linked = (event: Event) => (
  <ActivityFeed.Item unread={!event.read}>
    <ActivityFeed.Avatar name={event.who} />
    <ActivityFeed.Content>
      <ActivityFeed.Link render={<button type="button" />}>{event.what}</ActivityFeed.Link>
    </ActivityFeed.Content>
    <ActivityFeed.Time date={event.at} />
  </ActivityFeed.Item>
);
const finish = () => {
  for (const el of items()) for (const a of el.getAnimations()) a.finish();
};
const without = (...ids: string[]) => EVENTS.filter((e) => !ids.includes(e.id));

describe("Activity Feed review", () => {
  test("a row closes to nothing as it leaves, and opens from nothing", async () => {
    for (const density of ["comfortable", "compact"] as const) {
      const screen = await render(<Feed density={density} />);
      const added = { id: "n", who: "Budi", what: "started a sprint", at: NOW };
      await screen.rerender(<Feed density={density} items={[added, ...without("c")]} />);
      const height = (state: string, end: boolean) => {
        const el = items().find((one) => one.hasAttribute(state)) as HTMLElement;
        for (const a of el.getAnimations()) {
          a.pause();
          const total = Number(a.effect?.getComputedTiming().endTime);
          a.currentTime = end ? total - 0.001 : 0;
        }
        return el.getBoundingClientRect().height;
      };
      expect(height("data-leaving", true)).toBeLessThan(1);
      expect(height("data-entering", false)).toBeLessThan(1);
      await screen.unmount();
    }
  });

  test("an unread item's Link is described as unread", async () => {
    await render(<Feed items={EVENTS.slice(0, 2)} renderItem={linked} />);
    const [unread, read] = $$("activity-feed-link");
    const id = unread?.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(id)?.textContent?.trim()).toBe("Unread:");
    expect(read?.hasAttribute("aria-describedby")).toBe(false);
  });

  test("focus moves on when its item leaves: to the next, the previous, then the root", async () => {
    const screen = await render(<Feed renderItem={linked} />);
    const link = (what: string) => screen.getByRole("button", { name: what }).element();
    (link("commented on Login bug") as HTMLElement).focus();
    await screen.rerender(<Feed renderItem={linked} items={without("b")} />);
    expect(document.activeElement).toBe(link("closed CSV export"));
    finish();
    (link("joined the project") as HTMLElement).focus();
    await screen.rerender(<Feed renderItem={linked} items={without("b", "e")} />);
    expect(document.activeElement).toBe(link("opened Payment retries"));
    await screen.rerender(<Feed renderItem={linked} items={[]} />);
    expect(document.activeElement).toBe($$("activity-feed")[0]);
  });

  test("the first items to arrive are a first draw", async () => {
    const screen = await render(<Feed items={[]} />);
    await screen.rerender(<Feed />);
    expect(items()).toHaveLength(5);
    expect(items().filter((el) => el.hasAttribute("data-entering"))).toEqual([]);
  });

  test("a leaving item shows what it last showed", async () => {
    const screen = await render(<Feed />);
    const edited = EVENTS.map((e) => (e.id === "b" ? { ...e, what: "edited Login bug" } : e));
    await screen.rerender(<Feed items={edited} />);
    await screen.rerender(<Feed items={edited.filter((e) => e.id !== "b")} />);
    const leaving = items().find((el) => el.hasAttribute("data-leaving"));
    expect(leaving?.textContent).toContain("edited Login bug");
  });

  test("items that leave one after another keep their order", () => {
    const start: Presence<string> = {
      keys: ["a", "b", "c", "d"],
      items: ["a", "b", "c", "d"],
      entering: new Set(),
      leaving: new Map(),
    };
    for (const steps of [
      [
        ["a", "b", "d"],
        ["a", "d"],
      ],
      [
        ["a", "c", "d"],
        ["a", "d"],
      ],
      [["a", "b", "d"], ["d"]],
    ]) {
      const end = steps.reduce((now, keys) => nextPresence(now, keys, keys), start);
      expect(entriesOf(end).map((one) => one.key)).toEqual(["a", "b", "c", "d"]);
    }
  });

  test("links, buttons, and the time inside an item are above the item's Link", async () => {
    await render(
      <ActivityFeed.Root now={NOW}>
        <ActivityFeed.List>
          <ActivityFeed.Item>
            <ActivityFeed.Avatar name="Budi" />
            <ActivityFeed.Content>
              <ActivityFeed.Link render={<button type="button" />}>Open</ActivityFeed.Link>
              <ActivityFeed.Excerpt>
                <a href="#spec">the spec</a> <button type="button">React</button>{" "}
                <time title="Noon">12:00</time>
              </ActivityFeed.Excerpt>
            </ActivityFeed.Content>
            <ActivityFeed.Time date={NOW - HOUR} />
          </ActivityFeed.Item>
        </ActivityFeed.List>
      </ActivityFeed.Root>,
    );
    const hit = (el: Element) => {
      const box = el.getBoundingClientRect();
      return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    };
    const excerpt = $$("activity-feed-excerpt")[0] as HTMLElement;
    for (const el of excerpt.querySelectorAll("a, button, time")) expect(hit(el)).toBe(el);
    const time = $$("activity-feed-time")[0] as HTMLElement;
    expect(hit(time)).toBe(time);
  });

  test("a named feed is a region", async () => {
    const screen = await render(<Feed aria-label="Inbox" />);
    await expect.element(screen.getByRole("region", { name: "Inbox" })).toBeInTheDocument();
  });
});
