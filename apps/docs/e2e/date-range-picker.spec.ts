import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("date-range-picker", {
  examples: ["Default", "Report", "Limits", "In a form", "States"],
  parts: ["Root", "Trigger", "Value", "Clear"],
  specimen: ".ow-date-picker",
});

const field = (page: Page) => demo(page).getByRole("combobox").first();
const popup = (page: Page) => page.locator(".ow-date-picker__popup");

test("two months on a wide screen and one on a phone", async ({ page }, testInfo) => {
  await visit(page, "/en/date-range-picker");
  await field(page).click();
  await expect(popup(page).locator(".ow-calendar__month")).toHaveCount(
    testInfo.project.name === "desktop" ? 2 : 1,
  );
  await expect
    .poll(() =>
      popup(page).evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= window.innerWidth;
      }),
    )
    .toBe(true);
});

test("a preset applies and closes", async ({ page }) => {
  await visit(page, "/en/date-range-picker");
  await field(page).click();
  await popup(page).getByRole("button", { name: "Last 7 days" }).click();
  await expect(popup(page)).toHaveCount(0);
  await expect(field(page)).toBeFocused();
  await expect(field(page)).not.toContainText("Pick a period");
});

test("the report bar shows the period that was chosen", async ({ page }) => {
  await visit(page, "/en/date-range-picker");
  await pick(page, "Report");
  await demo(page).getByRole("button", { name: "Show", exact: true }).click();
  await expect(demo(page).locator(".demo-calendar-out")).toContainText("Dec 1");
});

test("the Indonesian presets", async ({ page }) => {
  await visit(page, "/id/date-range-picker");
  await field(page).click();
  await expect(popup(page).getByRole("button", { name: "7 hari terakhir" })).toBeVisible();
});
