import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("kanban", {
  examples: ["Sprint", "Shortest", "Collapsed", "Column order", "Controlled", "Empty"],
  parts: ["Root", "Column", "Header", "Add", "Count", "Card", "Empty", "AddFooter", "Strip"],
  specimen: ".ow-kanban__column",
});

const column = (page: Page, name: string) => demo(page).getByRole("region", { name, exact: true });
const cards = (page: Page, name: string) => column(page, name).locator('[data-slot="kanban-card"]');

test("a card carried by keyboard lands in the next column and says so", async ({ page }) => {
  await visit(page, "/en/kanban");
  await pick(page, "Shortest");
  await expect(cards(page, "To do")).toHaveCount(2);
  await cards(page, "To do").first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(cards(page, "In progress")).toHaveCount(2);
  await expect(demo(page).locator('[data-slot="kanban-live"]')).toContainText(
    "Dropped Write the release notes in In progress",
  );
  await expect(cards(page, "In progress").first()).toBeFocused();
});

test("a card pulled by the mouse tears off and drops where the gap opens", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "a mouse drag");
  await visit(page, "/en/kanban");
  await pick(page, "Shortest");
  const card = cards(page, "To do").first();
  const from = await card.boundingBox();
  const to = await column(page, "Done").boundingBox();
  if (!from || !to) throw new Error("not laid out");
  await page.mouse.move(from.x + 30, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 100, { steps: 12 });
  // The gaps it passed are still closing; the one under the pointer holds the card's copy.
  await expect(column(page, "Done").locator('[data-slot="kanban-ghost"]')).toBeVisible();
  await page.mouse.up();
  await expect(cards(page, "Done")).toHaveCount(2);
  await expect(demo(page).locator('[data-slot="kanban-goo"]')).toHaveCount(0);
});

test("a column's menu pours open, sorts the sprint, and gives focus back", async ({ page }) => {
  await visit(page, "/en/kanban");
  const trigger = column(page, "Backlog").getByRole("button", { name: "Backlog column menu" });
  await trigger.click();
  await expect(page.getByRole("menuitemradio", { name: "Largest points" })).toBeVisible();
  await page.getByRole("menuitemradio", { name: "Largest points" }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(cards(page, "Backlog").first()).toContainText("LAN-44");
  await expect(trigger).toBeFocused();
});

test("a column collapses to a strip and opens again", async ({ page }) => {
  await visit(page, "/en/kanban");
  await pick(page, "Column order");
  await column(page, "Done").getByRole("button", { name: "Collapse Done" }).click();
  const strip = column(page, "Done").getByRole("button", { name: "Expand Done, 1 card" });
  await expect(strip).toBeFocused();
  await strip.press("Enter");
  await expect(cards(page, "Done")).toHaveCount(1);
});

test("adding a card by pointer and by keyboard focuses the new card", async ({ page }) => {
  await visit(page, "/en/kanban");
  const backlog = cards(page, "Backlog");
  await expect(backlog).toHaveCount(3);
  const add = column(page, "Backlog").getByRole("button", { name: "Add card", exact: true });
  await add.click();
  await expect(backlog).toHaveCount(4);
  await expect(backlog.last()).toContainText("New task");
  // Safari does not focus a button on click, and focus then stays where it is.
  await column(page, "Backlog").getByRole("button", { name: "Add card to Backlog" }).focus();
  await page.keyboard.press("Enter");
  await expect(backlog).toHaveCount(5);
  await expect(backlog.last()).toBeFocused();
  await expect(backlog.last()).toBeInViewport();
});

test("the Indonesian page speaks Indonesian", async ({ page }) => {
  await visit(page, "/id/kanban");
  await expect(demo(page).getByRole("region", { name: "Antrean", exact: true })).toBeVisible();
  await expect(demo(page).getByRole("button", { name: "Lipat Antrean" })).toBeVisible();
});
