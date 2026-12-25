import { describe, expect, onTestFinished, test } from "vitest";
import { render } from "vitest-browser-react";
import { ActivityFeed } from "./index";

const NOW = Date.parse("2026-12-25T12:00:00Z");
const rect = (slot: string) =>
  (document.querySelector(`[data-slot="${slot}"]`) as HTMLElement).getBoundingClientRect();

describe("Activity Feed geometry", () => {
  for (const [fontSize, dir] of [
    ["100%", "ltr"],
    ["116%", "ltr"],
    ["116%", "rtl"],
  ] as const) {
    test(`avatar, sentence, and time sit in a row at ${fontSize} ${dir}`, async () => {
      document.documentElement.style.fontSize = fontSize;
      onTestFinished(() => {
        document.documentElement.style.fontSize = "";
      });
      await render(
        <div dir={dir} style={{ inlineSize: 320 }}>
          <ActivityFeed.Root now={NOW}>
            <ActivityFeed.List>
              <ActivityFeed.Item unread>
                <ActivityFeed.Avatar name="Sarah Lim" />
                <ActivityFeed.Content>
                  {"Sarah moved a task with a very long name to Review ".repeat(2)}
                  {"unbroken".repeat(10)}
                </ActivityFeed.Content>
                <ActivityFeed.Time date={NOW - 60_000} />
              </ActivityFeed.Item>
            </ActivityFeed.List>
          </ActivityFeed.Root>
        </div>,
      );
      const row = rect("activity-feed-row");
      const avatar = rect("activity-feed-avatar");
      const content = rect("activity-feed-content");
      const time = rect("activity-feed-time");
      const dot = rect("activity-feed-dot");
      expect(row.width).toBeCloseTo(320, 0);
      for (const box of [avatar, content, time, dot]) {
        expect(box.left).toBeGreaterThanOrEqual(row.left - 0.5);
        expect(box.right).toBeLessThanOrEqual(row.right + 0.5);
      }
      if (dir === "ltr") {
        expect(dot.right).toBeLessThanOrEqual(avatar.left);
        expect(avatar.right).toBeLessThan(content.left);
        expect(content.right).toBeLessThanOrEqual(time.left);
      } else {
        expect(dot.left).toBeGreaterThanOrEqual(avatar.right);
        expect(avatar.left).toBeGreaterThan(content.right);
        expect(content.left).toBeGreaterThanOrEqual(time.right);
      }
    });
  }
});
