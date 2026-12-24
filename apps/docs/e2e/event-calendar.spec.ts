import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("event-calendar", {
  examples: [
    "Default",
    "Plain titles",
    "Week view",
    "Controlled",
    "A full day",
    "First day of the week",
    "Read only",
  ],
  parts: ["Root", "Header", "Title", "Views", "Grid", "Event", "More"],
  specimen: ".ow-event-calendar",
});

const title = (page: Page) => demo(page).locator(".ow-event-calendar__title");
const chip = (page: Page, name: RegExp) => demo(page).getByRole("button", { name });

test("an event is moved with the keyboard, and the line under the calendar says so", async ({
  page,
}) => {
  await visit(page, "/en/event-calendar");
  await expect(title(page)).toHaveText("December 2026");
  await chip(page, /PUS-28/).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(demo(page).locator(".demo-planner-moved")).toContainText("Friday, December 18");
  await expect(chip(page, /PUS-28/)).toBeFocused();
});

test("an event dragged to another day stays there", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "a mouse drag");
  await visit(page, "/en/event-calendar");
  const event = chip(page, /PUS-28/);
  await event.scrollIntoViewIfNeeded();
  const from = await event.boundingBox();
  const to = await demo(page)
    .getByRole("gridcell", { name: /December 24/ })
    .boundingBox();
  if (!from || !to) throw new Error("no boxes");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(demo(page).locator(".demo-planner-moved")).toContainText("Thursday, December 24");
  await expect(demo(page).locator(".ow-event-calendar__drag")).toHaveCount(0);
});

test("the legend filters, and the views and arrows move around", async ({ page }) => {
  await visit(page, "/en/event-calendar");
  const meetings = demo(page).getByRole("button", { name: "Meetings" });
  await meetings.click();
  await expect(meetings).toHaveAttribute("aria-pressed", "false");
  await expect(chip(page, /Stand-up/)).toHaveCount(0);
  await demo(page).getByRole("button", { name: "Next month" }).click();
  await expect(title(page)).toHaveText("January 2027");
  await demo(page).getByRole("button", { name: "Today" }).click();
  await demo(page).getByRole("button", { name: "Week", exact: true }).click();
  await expect(demo(page).getByRole("button", { name: "Next week" })).toBeVisible();
});

test("a full day pours out its list", async ({ page }) => {
  await visit(page, "/en/event-calendar");
  await pick(page, "A full day");
  await demo(page)
    .getByRole("button", { name: /more on Wednesday, December 9/ })
    .click();
  const list = page.getByRole("dialog", { name: /December 9/ });
  await expect(list.getByRole("button", { name: /PUS-23/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
});

test("the Indonesian page names its days in id-ID", async ({ page }) => {
  await visit(page, "/id/event-calendar");
  await expect(title(page)).toHaveText("Desember 2026");
  await expect(demo(page).getByRole("button", { name: "Hari ini" })).toBeVisible();
});

test("the page does not scroll sideways", async ({ page }) => {
  await visit(page, "/en/event-calendar");
  await expect(demo(page).locator(".ow-event-calendar")).toBeVisible();
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over).toBeLessThanOrEqual(0);
});
