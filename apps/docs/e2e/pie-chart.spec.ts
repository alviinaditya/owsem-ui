import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("pie-chart", {
  examples: ["Default", "Donut", "Without percents", "Loading", "Empty", "Dashboard"],
  parts: ["Root", "Pie", "Center", "Legend"],
  specimen: ".ow-pie-chart",
});

test("the arrow keys read the slices, and the tooltip writes full Rupiah", async ({ page }) => {
  await visit(page, "/en/pie-chart");
  const chart = demo(page).getByRole("img", { name: "Sales by payment method" });
  await expect(demo(page).locator(".ow-pie-chart__slice")).toHaveCount(4);
  await chart.focus();
  await page.keyboard.press("Home");
  await expect(demo(page).getByRole("status")).toContainText("Cash: IDR");
  await expect(demo(page).getByRole("status")).toContainText("42%");
  await expect(demo(page).locator(".ow-pie-chart__tooltip")).toContainText("Cash");
  await page.keyboard.press("Escape");
  await expect(demo(page).locator(".ow-pie-chart__tooltip")).toHaveCount(0);
});

test("the Indonesian page formats in id-ID", async ({ page }) => {
  await visit(page, "/id/pie-chart");
  // `pick` looks for the English picker's name.
  await page
    .locator('[data-example="donut"]')
    .first()
    .evaluate((el: HTMLElement) => el.click());
  await expect(demo(page).locator(".ow-pie-chart__center")).toContainText("jt");
});

test.describe("by touch", () => {
  // A tap needs a touch screen; the pointer still hovers with it.
  test.use({ hasTouch: true });

  test("the pointer or a tap shows the tooltip inside the chart", async ({ page }, testInfo) => {
    await visit(page, "/en/pie-chart");
    const chart = demo(page).getByRole("img");
    await expect(demo(page).locator(".ow-pie-chart__slice")).toHaveCount(4);
    const box = await chart.boundingBox();
    if (!box) throw new Error("no chart");
    // The right side, at the height of the middle: the first slice.
    const position = { x: box.width * 0.8, y: box.height / 2 };
    if (testInfo.project.name === "desktop") await chart.hover({ position });
    else await chart.tap({ position });
    const card = demo(page).locator(".ow-pie-chart__tooltip");
    await expect(card).toContainText("Cash");
    await expect
      .poll(async () => {
        const tip = await card.boundingBox();
        return tip ? tip.x >= box.x && tip.x + tip.width <= box.x + box.width + 0.5 : false;
      })
      .toBe(true);
  });
});

test("the legend hides a slice and brings it back", async ({ page }) => {
  await visit(page, "/en/pie-chart");
  const slices = demo(page).locator(".ow-pie-chart__slice");
  await expect(slices).toHaveCount(4);
  const qris = demo(page).getByRole("button", { name: /QRIS/ });
  await qris.click();
  await expect(qris).toHaveAttribute("aria-pressed", "false");
  await expect(slices).toHaveCount(3);
  await qris.click();
  await expect(slices).toHaveCount(4);
});

test("loading says so and then draws the slices", async ({ page }) => {
  await visit(page, "/en/pie-chart");
  await pick(page, "Loading");
  const root = demo(page).locator(".ow-pie-chart");
  await expect(root).toHaveAttribute("aria-busy", "true");
  await expect(demo(page).getByRole("status")).toHaveText("Loading chart");
  // A pie loads as a disc, a donut as a ring.
  await expect(demo(page).locator(".ow-pie-chart__ghost-disc")).toHaveCount(1);
  await demo(page).getByRole("button", { name: "Donut", exact: true }).click();
  await expect(demo(page).locator(".ow-pie-chart__ghost-ring")).toHaveCount(1);
  await demo(page).getByRole("button", { name: "Finish loading" }).click();
  await expect(root).not.toHaveAttribute("aria-busy", "true");
  await expect(demo(page).locator(".ow-pie-chart__slice")).toHaveCount(4);
});
