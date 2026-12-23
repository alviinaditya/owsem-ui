import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

// The y axis' labels are always drawn; the x axis leaves some out.
const yLabel = (page: Page) => demo(page).locator('[data-slot="chart-y-axis"] text').first();

pageTests("chart", {
  examples: [
    "Default",
    "Comparison",
    "Bars",
    "Grouped",
    "Stacked",
    "Two axes",
    "Loading",
    "Empty",
    "Dashboard",
  ],
  parts: ["Root", "Grid", "YAxis", "Area", "Line", "Legend"],
  specimen: ".ow-chart",
});

test("the arrow keys read the chart, and the tooltip writes full Rupiah", async ({ page }) => {
  await visit(page, "/en/chart");
  const chart = demo(page).getByRole("img", { name: "Daily revenue" });
  await expect(yLabel(page)).toBeVisible();
  await chart.focus();
  await page.keyboard.press("End");
  await expect(demo(page).getByRole("status")).toContainText("Nov 30: Revenue IDR");
  await expect(demo(page).locator(".ow-chart__tooltip")).toContainText("Nov 30");
  await page.keyboard.press("Escape");
  await expect(demo(page).locator(".ow-chart__tooltip")).toHaveCount(0);
});

test("the Indonesian page formats in id-ID", async ({ page }) => {
  await visit(page, "/id/chart");
  await expect(demo(page).locator(".ow-chart__axis text", { hasText: "jt" }).first()).toBeVisible();
});

test.describe("by touch", () => {
  // A tap needs a touch screen; the pointer still hovers with it.
  test.use({ hasTouch: true });

  test("the pointer or a tap shows the tooltip inside the chart", async ({ page }, testInfo) => {
    await visit(page, "/en/chart");
    await pick(page, "Comparison");
    const chart = demo(page).getByRole("img");
    await expect(yLabel(page)).toBeVisible();
    const box = await chart.boundingBox();
    if (!box) throw new Error("no chart");
    const position = { x: box.width - 4, y: box.height / 2 };
    if (testInfo.project.name === "desktop") await chart.hover({ position });
    else await chart.tap({ position });
    const card = demo(page).locator(".ow-chart__tooltip");
    await expect(card).toContainText("Sun");
    await expect
      .poll(async () => {
        const tip = await card.boundingBox();
        return tip ? tip.x >= box.x && tip.x + tip.width <= box.x + box.width : false;
      })
      .toBe(true);
  });
});

test("the legend hides a series and brings it back", async ({ page }) => {
  await visit(page, "/en/chart");
  await pick(page, "Grouped");
  const columns = demo(page).locator(".ow-chart__column");
  await expect(columns).toHaveCount(14);
  const qris = demo(page).getByRole("button", { name: "QRIS" });
  await qris.click();
  await expect(qris).toHaveAttribute("aria-pressed", "false");
  await expect(columns).toHaveCount(7);
  await qris.click();
  await expect(columns).toHaveCount(14);
});

test("a stack shares a column, and a hidden series leaves it", async ({ page }) => {
  await visit(page, "/en/chart");
  await pick(page, "Stacked");
  const columns = demo(page).locator(".ow-chart__column");
  await expect(columns).toHaveCount(21);
  const lefts = () =>
    columns.evaluateAll(
      (paths) => new Set(paths.map((path) => Math.round(path.getBoundingClientRect().left))).size,
    );
  await expect.poll(lefts).toBe(7);
  await demo(page).getByRole("button", { name: "QRIS" }).click();
  await expect(columns).toHaveCount(14);
});

test("two axes each write their own values", async ({ page }) => {
  await visit(page, "/en/chart");
  await pick(page, "Two axes");
  const axes = demo(page).locator('[data-slot="chart-y-axis"]');
  await expect(axes.first().locator("text").first()).toContainText("IDR");
  await expect(demo(page).locator('[data-side="end"] text').first()).toHaveText("0");
  await demo(page).getByRole("img").focus();
  await page.keyboard.press("End");
  await expect(demo(page).getByRole("status")).toContainText(/Revenue IDR.*Transactions \d+/);
});

test("loading says so and then draws the data", async ({ page }) => {
  await visit(page, "/en/chart");
  await pick(page, "Loading");
  const root = demo(page).locator(".ow-chart");
  await expect(root).toHaveAttribute("aria-busy", "true");
  await expect(demo(page).getByRole("status")).toHaveText("Loading chart");
  const columns = demo(page).locator(".ow-chart__ghost-column");
  await expect(columns).toHaveCount(0);
  await demo(page).getByRole("button", { name: "Bar", exact: true }).click();
  await expect(columns).toHaveCount(7);
  await demo(page).getByRole("button", { name: "Area", exact: true }).click();
  await demo(page).getByRole("button", { name: "Finish loading" }).click();
  await expect(demo(page).locator('[data-slot="chart-loading"]')).toHaveCount(0);
  await expect(root).not.toHaveAttribute("aria-busy", "true");
  await expect(demo(page).locator(".ow-chart__area path").first()).toBeVisible();
});

test("the x labels never overlap", async ({ page }) => {
  await visit(page, "/en/chart");
  for (const title of ["Default", "Bars"]) {
    await pick(page, title);
    await expect
      .poll(() =>
        demo(page)
          .locator('.ow-chart__axis text[text-anchor="middle"][visibility="visible"]')
          .evaluateAll((texts) => {
            const boxes = texts.map((text) => text.getBoundingClientRect());
            const clash = boxes.filter((b, i) => i > 0 && b.left < (boxes[i - 1]?.right ?? 0));
            return boxes.length > 1 && clash.length === 0;
          }),
      )
      .toBe(true);
  }
});
