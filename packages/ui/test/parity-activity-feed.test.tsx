import type { ReactElement } from "react";
import { describe, expect, test } from "vitest";
import { ActivityFeed as CssFeed } from "../src/components/activity-feed/index";
import { activityFeedSlots } from "../src/tailwind/activity-feed/activity-feed-variants";
import { ActivityFeed as TwFeed } from "../src/tailwind/activity-feed/index";
import { avatarSlots, avatarVariants } from "../src/tailwind/avatar/avatar-variants";
import { relativeTimeSlots } from "../src/tailwind/relative-time/relative-time-variants";
import { type Case, classNames, PROPS, setMedia, tailwindParity } from "./parity";

// Activity Feed in Tailwind CSS v4 (src/tailwind/activity-feed) against activity-feed.css.

const candidates = classNames(
  ...Object.values(activityFeedSlots),
  ...Object.values(avatarSlots),
  avatarVariants({ size: "sm" }),
  relativeTimeSlots.root,
);
const tw = tailwindParity(candidates);
const twMotion = tailwindParity(candidates, [
  { what: /^box /, reason: "An item arriving or leaving is measured part way." },
]);

const props = [
  ...PROPS,
  "gridTemplateRows",
  "clipPath",
  "overflowWrap",
  "textAlign",
  "listStyleType",
  "animationName",
  "animationDuration",
  "animationTimingFunction",
  "transitionProperty",
  "transitionDuration",
];

const NOW = Date.parse("2026-12-25T12:00:00Z");
type Feed = typeof CssFeed;

const make = (name: string, ui: (F: Feed) => ReactElement): Case => ({
  name,
  css: ui(CssFeed),
  tw: ui(TwFeed),
});

const feed = (F: Feed, density: "comfortable" | "compact") => (
  <F.Root density={density} now={NOW} timeZone="UTC">
    <F.Group>
      <F.GroupLabel>Today</F.GroupLabel>
      <F.List>
        <F.Item unread>
          <F.Avatar name="Sarah Lim" />
          <F.Content>
            <F.Link href="#a">Sarah moved Checkout flow</F.Link>
            <F.Excerpt>
              To do → <a href="#review">Review</a>
            </F.Excerpt>
          </F.Content>
          <F.Time date={NOW - 60_000} />
          <F.ItemActions>
            <button type="button">Archive</button>
          </F.ItemActions>
        </F.Item>
        <F.Item selected>
          <F.Avatar name="Budi" />
          <F.Content>Budi commented</F.Content>
          <F.Time date={NOW - 3_600_000} />
        </F.Item>
      </F.List>
    </F.Group>
  </F.Root>
);

const cases: Case[] = [
  make("comfortable", (F) => feed(F, "comfortable")),
  make("compact", (F) => feed(F, "compact")),
];

const mark = (side: Element) => {
  const [first, second] = [...side.querySelectorAll("[data-slot=activity-feed-item]")];
  first?.setAttribute("data-entering", "");
  second?.setAttribute("data-leaving", "");
};

describe("Activity Feed in Tailwind CSS v4 against activity-feed.css", () => {
  test("both densities match in both themes and right to left", async () => {
    await tw.parity(cases, { props });
    await tw.parity(cases, { props, theme: "dark" });
    await tw.parity(cases, { props, dir: "rtl" });
  });

  // The media itself cannot be turned off here: a touch screen with a stylus is fine yet no hover.
  test("actions hide only where the pointer is fine and hovers, as the CSS does", () => {
    expect(activityFeedSlots.actions).not.toContain("pointer-fine:");
    expect(activityFeedSlots.actions).toContain("(hover:hover)_and_(pointer:fine)]:opacity-0");
  });

  test("hover, and focus on the link", { timeout: 60_000 }, async () => {
    for (const name of ["comfortable", "compact"]) {
      await tw.states(cases, name, "hover", { props, target: "[data-slot=activity-feed-row]" });
      await tw.states(cases, name, "focus", { props, target: "[data-slot=activity-feed-link]" });
    }
  });

  test("forced colors match", async () => {
    await setMedia("forced-colors");
    await tw.parity(cases, { props });
  });

  test("more contrast matches", async () => {
    await setMedia("more-contrast");
    await tw.parity(cases, { props });
  });

  test("arriving and leaving are the same motion", async () => {
    await twMotion.motion(cases, { prepare: mark });
    await setMedia("reduced-motion");
    await twMotion.motion(cases, { prepare: mark });
  });
});
