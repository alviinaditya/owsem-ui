import { DirectionProvider } from "@base-ui/react/direction-provider";
import { beforeEach, describe, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { insets, rect, TOL } from "../../../test/geometry.ts";
import { timerFrames } from "../../../test/timer-frames.ts";
import { Button } from "../button";
import { SelectPanel } from "./index";

// The trigger is as tall as a Button of its size; the search's magnifier stands where the items'
// first icon does, and the check sits at the row's end, on either side of a right-to-left page.
const SIZES = [
  ["sm", 32],
  ["md", 40],
  ["lg", 48],
] as const;

const q = (slot: string) => document.querySelector(`[data-slot="${slot}"]`) as HTMLElement;
const close = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(TOL);

const icon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" data-slot="my-icon">
    <circle cx="12" cy="12" r="8" />
  </svg>
);
const ITEMS = [{ label: "To do" }, { label: "In progress" }];

function Panel({ size, open }: { size: "sm" | "md" | "lg"; open?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 8, padding: 80, alignItems: "flex-start" }}>
      <SelectPanel.Root
        items={ITEMS}
        size={size}
        defaultValue={ITEMS[0]}
        defaultOpen={open}
        aria-label="Status"
        renderItem={(item) => (
          <>
            {icon}
            {item.label}
          </>
        )}
      />
      <Button size={size} variant="ghost">
        Beside
      </Button>
    </div>
  );
}

describe("Select Panel geometry", () => {
  beforeEach(() => {
    timerFrames();
  });

  test.each(SIZES)("%s: the trigger is as tall as a Button", async (size, height) => {
    await render(<Panel size={size} />);
    const trigger = rect(q("select-panel-trigger"));
    close(trigger.height, rect(q("button")).height);
    if (document.documentElement.style.fontSize === "") close(trigger.height, height);
    const value = insets(q("select-panel-value"), q("select-panel-trigger"));
    close(value.top, value.bottom);
  });

  test.each(SIZES)("%s: the panel's icons stand in one column", async (size) => {
    await render(<Panel size={size} open />);
    await expect.poll(() => q("select-panel-item")).not.toBeNull();
    await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
    const panel = rect(q("select-panel-popup"));
    const magnifier = rect(document.querySelector(".ow-select-panel__search-icon") as Element);
    const first = rect(q("select-panel-item").querySelector("svg") as Element);
    close(magnifier.left, first.left);
    const check = rect(q("combobox-item-indicator"));
    const item = rect(q("select-panel-item"));
    expect(check.right).toBeLessThanOrEqual(item.right);
    expect(panel.width).toBeGreaterThanOrEqual(224 - TOL);
    for (const row of document.querySelectorAll('[data-slot="select-panel-item"]')) {
      expect(rect(row).height).toBeGreaterThanOrEqual(24);
    }
  });

  test("an avatar a little taller than the line keeps the trigger's height", async () => {
    await render(
      <>
        <SelectPanel.Root
          items={ITEMS}
          defaultValue={ITEMS[0]}
          aria-label="Assignee"
          renderItem={(item) => (
            <>
              <span style={{ flex: "none", inlineSize: "1.4em", blockSize: "1.4em" }} />
              {item.label}
            </>
          )}
        />
        <Button variant="ghost">Beside</Button>
      </>,
    );
    close(rect(q("select-panel-trigger")).height, rect(q("button")).height);
  });

  test("right to left: the check is at the left, the magnifier at the right", async () => {
    await render(
      <DirectionProvider direction="rtl">
        <div dir="rtl">
          <Panel size="md" />
        </div>
      </DirectionProvider>,
    );
    await userEvent.click(q("select-panel-trigger"));
    await expect.poll(() => q("select-panel-item")).not.toBeNull();
    await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
    const item = rect(q("select-panel-item"));
    const first = rect(q("select-panel-item").querySelector("svg") as Element);
    const check = rect(q("combobox-item-indicator"));
    const magnifier = rect(document.querySelector(".ow-select-panel__search-icon") as Element);
    expect(check.right).toBeLessThan(first.left);
    close(magnifier.right, first.right);
    expect(first.right).toBeLessThanOrEqual(item.right);
    close(rect(q("select-panel-popup")).right, rect(q("select-panel-trigger")).right);
  });

  test("a narrow screen keeps the panel inside it, scrolling its list", async () => {
    const many = Array.from({ length: 40 }, (_, i) => `Item ${i + 1}`);
    await render(<SelectPanel.Root items={many} aria-label="Many" defaultOpen />);
    await expect.poll(() => q("select-panel-item")).not.toBeNull();
    await expect.poll(() => document.querySelector("[data-starting-style]")).toBeNull();
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(rect(q("select-panel-popup")).height).toBeLessThanOrEqual(24 * rem + TOL);
    const list = q("select-panel-list");
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    expect(rect(q("select-panel-search")).height).toBeGreaterThanOrEqual(24);
  });
});
