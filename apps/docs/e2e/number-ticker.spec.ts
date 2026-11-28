import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("number-ticker", {
  examples: ["Default", "Format", "Count", "Countdown", "Heading"],
  parts: ["Root", "Reading", "Digit", "Entry", "Symbol"],
  specimen: ".ow-number-ticker__digit",
});

/** What a screen reader reads of each number on the stage. */
const readings = (page: Page) => demo(page).locator(".ow-number-ticker__text");

/** The box of the line around a number, which must not move when the number changes. */
const box = (page: Page) =>
  demo(page)
    .locator(".demo-card")
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height)];
    });

test("Default: a step changes the number, and the reading is the final value at once", async ({
  page,
}) => {
  await visit(page, "/en/number-ticker");
  await expect(readings(page)).toHaveText("1,284");
  const before = await box(page);
  await demo(page).getByRole("button", { name: "+1", exact: true }).click();
  await expect(readings(page)).toHaveText("1,285");
  await demo(page).getByRole("button", { name: "+250,000" }).click();
  await expect(readings(page)).toHaveText("251,285");
  // The digits settle: one entry in each column, and the card is as tall as it was.
  await expect(demo(page).locator("[data-moving]")).toHaveCount(0);
  await expect(demo(page).locator(".ow-number-ticker__entry")).toHaveCount(6);
  expect((await box(page))[1]).toBe(before[1]);
  await demo(page).getByRole("button", { name: "Reset" }).click();
  await expect(readings(page)).toHaveText("1,284");
  await expect(demo(page).locator(".ow-number-ticker__digit")).toHaveCount(4);
});

test("Default: the columns are hidden from assistive technology", async ({ page }) => {
  await visit(page, "/en/number-ticker");
  const visual = demo(page).locator(".ow-number-ticker__text + [aria-hidden=true]");
  await expect(visual).toHaveCount(1);
  await expect(demo(page).locator("[aria-live]")).toHaveCount(0);
});

test("Format: the sign and separators change with the format, the digits roll", async ({
  page,
}) => {
  await visit(page, "/en/number-ticker");
  await pick(page, "Format");
  await expect(readings(page)).toHaveText(/^Rp\s?1\.284\.500,50$/);
  await demo(page).getByRole("button", { name: "USD" }).click();
  await expect(readings(page)).toHaveText("$1,284,500.50");
  await demo(page).getByRole("button", { name: "%" }).click();
  await expect(readings(page)).toHaveText("74.2%");
  await demo(page).getByRole("button", { name: "Change value" }).click();
  await expect(readings(page)).toHaveText("9.5%");
  await demo(page).getByRole("button", { name: "1.2M" }).click();
  await expect(readings(page)).toHaveText("98.8K");
});

test("Count: each stat counts up from 0 to its value, and Replay counts again", async ({
  page,
}) => {
  await visit(page, "/en/number-ticker");
  await pick(page, "Count");
  await expect(readings(page)).toHaveText(["48,210", "$1,284,501", "99.94%"], { timeout: 8000 });
  await demo(page).getByRole("button", { name: "Replay" }).click();
  await expect(readings(page)).toHaveText(["48,210", "$1,284,501", "99.94%"], { timeout: 8000 });
});

test("Countdown: Start counts down by the second, Reset goes back to 01:30", async ({ page }) => {
  await visit(page, "/en/number-ticker");
  await pick(page, "Countdown");
  const timer = demo(page).getByRole("timer");
  await expect(timer.locator(".ow-number-ticker__text")).toHaveText(["01", "30"]);
  await demo(page).getByRole("button", { name: "Start" }).click();
  await expect(timer.locator(".ow-number-ticker__text").last()).toHaveText("29", { timeout: 4000 });
  await demo(page).getByRole("button", { name: "Pause" }).click();
  await demo(page).getByRole("button", { name: "Reset" }).click();
  await expect(timer.locator(".ow-number-ticker__text")).toHaveText(["01", "30"]);
});

test("Heading: it takes the heading's font, and adds a live region when asked", async ({
  page,
}) => {
  await visit(page, "/en/number-ticker");
  await pick(page, "Heading");
  const heading = demo(page).getByRole("heading");
  const ticker = heading.locator(".ow-number-ticker");
  await expect(ticker).toHaveAttribute("aria-live", "polite");
  const [font, size] = await ticker.evaluate((el) => {
    const own = getComputedStyle(el);
    const parent = getComputedStyle(el.parentElement as Element);
    return [own.fontFamily === parent.fontFamily, own.fontSize === parent.fontSize];
  });
  expect([font, size]).toEqual([true, true]);
  await demo(page).getByRole("button", { name: "Someone joined" }).click();
  await expect(ticker.locator(".ow-number-ticker__text")).toHaveText("12,481");
  await expect(heading).toContainText("Join");
});
