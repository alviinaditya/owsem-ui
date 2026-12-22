import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("date-picker", {
  examples: ["Default", "In a form", "Clearable", "Limits", "States"],
  parts: ["Root", "Trigger", "Value", "Clear"],
  specimen: ".ow-date-picker",
});

const field = (page: Page) => demo(page).getByRole("combobox").first();
const popup = (page: Page) => page.locator(".ow-date-picker__popup");

test("choosing a day closes the calendar and returns focus", async ({ page }) => {
  await visit(page, "/en/date-picker");
  await field(page).focus();
  await page.keyboard.press("Enter");
  await expect(popup(page)).toBeVisible();
  await expect(popup(page).locator('[data-slot="calendar-day"][tabindex="0"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(popup(page)).toHaveCount(0);
  await expect(field(page)).toBeFocused();
  await expect(field(page)).not.toContainText("Pick a date");
});

test("a required date holds the form, then submits as ISO", async ({ page }) => {
  await visit(page, "/en/date-picker");
  await pick(page, "In a form");
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page)).toContainText("Pick a date first.");
  await expect(field(page)).toHaveAttribute("aria-invalid", "true");
  await expect(field(page)).toBeFocused();
  await field(page).click();
  await popup(page).locator('[data-slot="calendar-day"][data-today]').click();
  await demo(page).getByRole("button", { name: "Save" }).click();
  await expect(demo(page).locator(".demo-calendar-out")).toHaveText(/Saved: \d{4}-\d{2}-\d{2}/);
});

test("clear empties the field", async ({ page }) => {
  await visit(page, "/en/date-picker");
  await pick(page, "Clearable");
  await demo(page).getByRole("button", { name: "Clear date" }).click();
  await expect(field(page)).toContainText("Pick a date");
  await expect(field(page)).toBeFocused();
});

test("the calendar fits the screen", async ({ page }) => {
  await visit(page, "/en/date-picker");
  await field(page).click();
  await expect(popup(page)).toBeVisible();
  await expect
    .poll(() =>
      popup(page).evaluate((el) => {
        const box = el.getBoundingClientRect();
        return box.left >= 0 && box.right <= window.innerWidth;
      }),
    )
    .toBe(true);
});
