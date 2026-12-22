import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("calendar", {
  examples: ["Default", "Range", "Two months", "Limits", "Custom day", "Locale", "Sizes"],
  parts: ["Root", "Previous", "Next", "Title", "Grid", "Day"],
  specimen: ".ow-calendar",
});

const calendar = (page: Page) => demo(page).locator(".ow-calendar").first();
const day = (page: Page, name: string) => calendar(page).getByRole("button", { name });

test("a press chooses a day, and the keys move between days and months", async ({ page }) => {
  await visit(page, "/en/calendar");
  await pick(page, "Limits");
  await day(page, "Wednesday, December 9, 2026").click();
  await expect(day(page, "Wednesday, December 9, 2026")).toHaveAttribute("data-selected", "");
  await page.keyboard.press("ArrowDown");
  await expect(day(page, "Wednesday, December 16, 2026")).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(calendar(page).locator(".ow-calendar__title")).toHaveText("January 2027");
  // Past max, focus stops there.
  await expect(day(page, "Friday, January 15, 2027")).toBeFocused();
});

test("a range takes two presses", async ({ page }) => {
  await visit(page, "/en/calendar");
  await pick(page, "Range");
  await day(page, "Tuesday, December 15, 2026").click();
  await day(page, "Thursday, December 10, 2026").click();
  await expect(day(page, "Thursday, December 10, 2026")).toHaveAttribute("data-range-start", "");
  await expect(day(page, "Tuesday, December 15, 2026")).toHaveAttribute("data-range-end", "");
  await expect(calendar(page).getByRole("status")).toHaveText(
    "Selected Dec 10, 2026 – Dec 15, 2026",
  );
});

test("the Indonesian page writes Indonesian", async ({ page }) => {
  await visit(page, "/id/calendar");
  await expect(calendar(page).getByRole("button", { name: "Bulan berikutnya" })).toBeVisible();
  await expect(calendar(page).locator(".ow-calendar__weekday").first()).toContainText("Min");
});

test("nothing overflows the page", async ({ page }) => {
  await visit(page, "/en/calendar");
  for (const title of ["Two months", "Sizes", "Locale"]) {
    await pick(page, title);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  }
});
