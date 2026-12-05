import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("empty-state", {
  examples: ["Default", "Sizes", "Critical", "In a card"],
  parts: ["Root", "Icon", "Title", "Description", "Actions"],
  specimen: ".ow-empty-state",
});

test("the sizes grow the icon tile, and a small one-liner goes quiet", async ({ page }) => {
  await visit(page, "/en/empty-state");
  await pick(page, "Sizes");
  const blocks = demo(page).locator(".ow-empty-state");
  await expect(blocks).toHaveCount(3);
  const tiles = demo(page).locator(".ow-empty-state__icon");
  expect(
    // The layout width: the preview stage scales its demo to fit.
    await tiles.evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetWidth)),
  ).toEqual([40, 48]);
  const weights = await demo(page)
    .locator(".ow-empty-state__title")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).fontWeight));
  expect(weights).toEqual(["400", "500", "500"]);
  await expect(demo(page).getByRole("heading", { level: 2, name: "Page not found" })).toBeVisible();
});

test("the critical tone is an alert with a tinted icon hidden from screen readers", async ({
  page,
}) => {
  await visit(page, "/en/empty-state");
  await pick(page, "Critical");
  const alert = demo(page).getByRole("alert");
  await expect(alert).toContainText("Could not load the apps");
  await expect(alert).toHaveAttribute("data-tone", "critical");
  await expect(alert.locator(".ow-empty-state__icon")).toHaveAttribute("aria-hidden", "true");
  await expect(alert.getByRole("button", { name: "Try again" })).toBeVisible();
});
