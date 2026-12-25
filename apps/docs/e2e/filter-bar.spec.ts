import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("filter-bar", {
  examples: ["Default", "Dates", "Controlled", "Custom chip", "Empty result"],
  parts: ["Root", "Add", "Chip", "Field", "Operator", "Value", "Remove", "Clear"],
  specimen: ".ow-filter-bar__chip",
});

test("a filter is added, narrows the table, flips to is not, and is removed", async ({ page }) => {
  await visit(page, "/en/filter-bar");
  const rows = demo(page).getByRole("row");
  // It starts with the tasks still in play.
  await expect(rows).toHaveCount(5);
  const add = demo(page).locator('[data-slot="filter-bar-add"]');
  await expect(add).toHaveText("Filter 1");
  await add.click();
  await page.getByRole("option", { name: "Priority" }).click();
  await page.getByRole("option", { name: "Low" }).click();
  await expect(rows).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
  await demo(page).getByRole("button", { name: "Operator: is", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "is not" }).click();
  await expect(rows).toHaveCount(4);
  await demo(page).getByRole("button", { name: "Remove Priority filter" }).click();
  await expect(rows).toHaveCount(5);
  await expect(add).toBeFocused();
});

test("a date is picked from the calendar", async ({ page }) => {
  await visit(page, "/en/filter-bar");
  await pick(page, "Dates");
  await expect(demo(page).getByText("3 of 5 tasks")).toBeVisible();
  await demo(page).getByRole("button", { name: "Operator: before", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "after" }).click();
  await expect(demo(page).getByText("2 of 5 tasks")).toBeVisible();
  await demo(page).getByRole("button", { name: "Values: Dec 30, 2026" }).click();
  await page.getByRole("gridcell", { name: /December 31/ }).click();
  await expect(demo(page).getByText("1 of 5 tasks")).toBeVisible();
});

test("an empty result has a way out", async ({ page }) => {
  await visit(page, "/en/filter-bar");
  await pick(page, "Empty result");
  await expect(demo(page).getByText("No task matches")).toBeVisible();
  await demo(page).getByRole("button", { name: "Clear filters" }).click();
  await expect(demo(page).getByRole("row")).toHaveCount(6);
  await expect(demo(page).locator('[data-slot="filter-bar-add"]')).toBeFocused();
});
