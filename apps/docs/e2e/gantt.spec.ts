import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("gantt", {
  examples: ["Default", "Read only", "Months", "Grouped", "Custom row", "Controlled", "Empty"],
  parts: ["Root", "Toolbar", "Chart", "Bar", "Milestone", "Link", "Today"],
  specimen: ".ow-gantt",
});

const bar = (page: Page, name: string) => demo(page).getByRole("button", { name, exact: true });

test("the arrow keys move a bar and say its new dates", async ({ page }) => {
  await visit(page, "/en/gantt");
  const checkout = bar(page, "Checkout redesign");
  await checkout.focus();
  await page.keyboard.press("ArrowRight");
  await expect(demo(page).getByRole("status")).toHaveText("Checkout redesign: Jan 12 – 20, 2027");
  await expect(checkout).toBeFocused();
});

test("a drag moves a bar by whole days under the pointer, in the scaled preview", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "a mouse drag");
  await visit(page, "/en/gantt");
  const checkout = bar(page, "Checkout redesign");
  // A day on screen, from the header's ticks.
  const ticks = demo(page).locator('[data-slot="gantt-tick"]');
  const day = await ticks.first().evaluate((el) => el.getBoundingClientRect().width);
  const from = await checkout.boundingBox();
  if (!from) throw new Error("no bar");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 2 * day, from.y + from.height / 2, { steps: 4 });
  await expect(demo(page).locator('[data-slot="gantt-tip"]')).toHaveText("Jan 13 – 21");
  await page.mouse.up();
  await expect
    .poll(async () => Math.abs(((await checkout.boundingBox())?.x ?? 0) - from.x - 2 * day))
    .toBeLessThan(1.5);
});

test("a group folds, and Months draws a column a week", async ({ page }) => {
  await visit(page, "/en/gantt");
  await pick(page, "Grouped");
  const fold = demo(page).getByRole("button", { name: /^Courier app/ });
  await expect(fold).toHaveAttribute("aria-expanded", "false");
  await expect(bar(page, "Courier route map")).toHaveCount(0);
  await fold.click();
  await expect(bar(page, "Courier route map")).toHaveCount(1);
  await demo(page).getByRole("button", { name: "Months", exact: true }).click();
  await expect(demo(page).locator(".ow-gantt")).toHaveAttribute("data-scale", "month");
});

test("the Indonesian page formats in id-ID", async ({ page }) => {
  await visit(page, "/id/gantt");
  await expect(demo(page).getByRole("button", { name: "Hari ini" })).toBeVisible();
  // The first month shown is December: the range starts a week before the first task.
  const january = demo(page).locator(".ow-gantt__month-label", { hasText: "Januari 2027" });
  await expect(january).toHaveCount(1);
});

test("every row of the default example shows, without scrolling inside", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "a phone's stage is shorter than the rows");
  await visit(page, "/en/gantt");
  const hidden = () =>
    demo(page)
      .locator('[data-slot="gantt-chart"]')
      .evaluate((el) => el.scrollHeight - el.clientHeight);
  await expect.poll(hidden).toBeLessThanOrEqual(0);
});

test("each bar of the custom row shows who has it", async ({ page }) => {
  await visit(page, "/en/gantt");
  await pick(page, "Custom row");
  const initials = demo(page).locator(".demo-gantt-avatar");
  await expect(initials.first()).toBeVisible();
  expect(new Set(await initials.allTextContents()).size).toBeGreaterThan(1);
  // And it sits inside the bar, not over its edge.
  const checkout = bar(page, "Checkout redesign");
  const outer = await checkout.boundingBox();
  const inner = await checkout.locator(".demo-gantt-avatar").boundingBox();
  if (!outer || !inner) throw new Error("no bar");
  expect(inner.height).toBeLessThan(outer.height);
  expect(inner.y).toBeGreaterThan(outer.y);
});
