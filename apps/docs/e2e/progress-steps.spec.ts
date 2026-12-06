import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("progress-steps", {
  examples: ["Default", "Orientation", "Statuses", "Live", "Status words", "Failure"],
  parts: ["Root", "Item", "Marker", "Label", "Description", "Status"],
  specimen: ".ow-progress-steps",
});

test("an ordered list whose active step is the current one, each with its status said", async ({
  page,
}) => {
  await visit(page, "/en/progress-steps");
  const list = demo(page).getByRole("list", { name: "WordPress install" });
  const items = list.getByRole("listitem");
  await expect(items).toHaveCount(4);
  expect(
    await items.evaluateAll((els) => els.map((el) => el.getAttribute("aria-current"))),
  ).toEqual([null, null, "step", null]);
  await expect(items.nth(0).locator(".ow-progress-steps__label")).toHaveText(
    "Preparing the server, Done",
  );
  await expect(items.nth(2).locator(".ow-progress-steps__label")).toHaveText(
    "Creating the database, In progress",
  );
  // The words are for screen readers: the marker is hidden from them.
  await expect(items.nth(0).locator(".ow-progress-steps__marker")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test("Next step finishes the active step and moves the current step on", async ({ page }) => {
  await visit(page, "/en/progress-steps");
  await pick(page, "Live");
  const items = demo(page).locator(".ow-progress-steps__item");
  await expect(items.nth(1)).toHaveAttribute("aria-current", "step");
  await demo(page).getByRole("button", { name: "Next step" }).click();
  await expect(items.nth(1)).toHaveAttribute("data-status", "done");
  await expect(items.nth(2)).toHaveAttribute("aria-current", "step");
  await expect(
    items.nth(1).locator(".ow-progress-steps__marker-glyph[data-visible]"),
  ).toHaveAttribute("data-glyph", "done");
  await demo(page).getByRole("button", { name: "Start over" }).click();
  await expect(items.nth(0)).toHaveAttribute("aria-current", "step");
});

test("Orientation lays the steps side by side: every marker on one row, left to right", async ({
  page,
}) => {
  await visit(page, "/en/progress-steps");
  await pick(page, "Orientation");
  const list = demo(page).getByRole("list", { name: "App deploy" });
  await expect(list).toHaveAttribute("data-orientation", "horizontal");
  const boxes = await list
    .locator(".ow-progress-steps__marker")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes).toHaveLength(4);
  expect(new Set(boxes.map((box) => Math.round(box.top))).size).toBe(1);
  for (let index = 1; index < boxes.length; index++) {
    expect(boxes[index]?.left ?? 0).toBeGreaterThan(boxes[index - 1]?.right ?? 0);
  }
  await expect(list.getByRole("listitem").nth(2)).toHaveAttribute("aria-current", "step");
});
