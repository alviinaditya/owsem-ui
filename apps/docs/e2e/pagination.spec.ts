import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("pagination", {
  examples: ["Default", "Labelled", "Sizes", "Range", "Rows per page"],
  parts: ["Root", "List", "Previous", "Link", "Ellipsis", "Next"],
  specimen: ".ow-pagination",
});

const nav = (page: Page) => demo(page).getByRole("navigation", { name: "Pagination" }).first();
const current = (page: Page) => nav(page).locator('[aria-current="page"]');

test("a page press moves the current page, and the range keeps its length", async ({ page }) => {
  await visit(page, "/en/pagination");
  await expect(current(page)).toHaveText("6");
  const items = nav(page).locator(".ow-pagination__item");
  const count = await items.count();
  await nav(page).getByRole("button", { name: "Next" }).click();
  await expect(current(page)).toHaveText("7");
  await expect(items).toHaveCount(count);
  await nav(page).getByRole("button", { name: "Previous" }).click();
  await expect(current(page)).toHaveText("6");
  await nav(page).getByRole("button", { name: "1", exact: true }).click();
  await expect(current(page)).toHaveText("1");
  await expect(nav(page).getByRole("button", { name: "Previous" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("the range text and the rows per page follow the pages", async ({ page }) => {
  await visit(page, "/en/pagination");
  await pick(page, "Range");
  await expect(demo(page).locator(".demo-pagination-range")).toHaveText("1–20 of 143");
  await nav(page).getByRole("button", { name: "Next" }).click();
  await expect(demo(page).locator(".demo-pagination-range")).toHaveText("21–40 of 143");

  await pick(page, "Rows per page");
  await demo(page).getByRole("combobox", { name: "Rows per page" }).click();
  await page.locator(".ow-select__popup").getByRole("option", { name: "50" }).click();
  await expect(demo(page).locator(".demo-pagination-range")).toHaveText("1–50 of 143");
  await expect(nav(page).locator(".ow-pagination__link")).toHaveText(["1", "2", "3"]);
});

test("the default list fits one row, even on a phone", async ({ page }) => {
  await visit(page, "/en/pagination");
  const tops = await nav(page)
    .locator(".ow-pagination__item")
    .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});
