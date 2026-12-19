import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("search-input", {
  examples: ["Default", "Shortcut", "Filter", "Sizes", "States"],
  parts: ["Root", "Input", "Clear", "Icon"],
  specimen: ".ow-search-input__clear",
});

test("the clear button and Escape empty the field and keep the focus", async ({ page }) => {
  await visit(page, "/en/search-input");
  const field = demo(page).getByRole("searchbox", { name: "Search" });
  await expect(field).toHaveValue("Button");
  await demo(page).getByRole("button", { name: "Clear search" }).click();
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await expect(demo(page).getByRole("button", { name: "Clear search" })).toHaveCount(0);
  await field.fill("Dialog");
  await field.press("Escape");
  await expect(field).toHaveValue("");
});

test("the filter follows the field, and the shortcut hint hides while it has text", async ({
  page,
}) => {
  await visit(page, "/en/search-input");
  await pick(page, "Filter");
  const field = demo(page).getByRole("searchbox", { name: "Filter fruit" });
  await field.fill("an");
  await expect(demo(page).getByRole("status")).toContainText("Banana");
  await expect(demo(page).getByRole("status")).not.toContainText("Apple");
  await field.press("Escape");
  await expect(demo(page).getByRole("status")).toContainText("Apple");

  await pick(page, "Shortcut");
  const search = demo(page).getByRole("searchbox", { name: "Search" });
  await expect(demo(page).locator(".ow-search-input__hint .ow-kbd")).toHaveText("/");
  await page.locator("body").press("/");
  await expect(search).toBeFocused();
  await page.keyboard.type("x");
  await expect(demo(page).locator(".ow-search-input__hint")).toHaveCount(0);
});
