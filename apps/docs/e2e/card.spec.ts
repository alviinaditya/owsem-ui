import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("card", {
  examples: ["Default", "Action", "Variants", "Sizes", "Link"],
  parts: ["Root", "Header", "Title", "Description", "Action", "Content", "Footer"],
  specimen: ".ow-card",
});

test("the Action sits at the end of the header, centered on the Title's line", async ({ page }) => {
  await visit(page, "/en/card");
  await pick(page, "Action");
  const card = demo(page).locator(".ow-card");
  await expect(card.getByRole("heading", { level: 3, name: "Recent activity" })).toBeVisible();
  const [header, title, action] = await Promise.all(
    [".ow-card__header", ".ow-card__title", ".ow-card__action"].map((selector) =>
      card.locator(selector).evaluate((el) => {
        const box = el.getBoundingClientRect();
        return { middle: box.top + box.height / 2, right: box.right };
      }),
    ),
  );
  expect(Math.abs((action?.middle ?? 0) - (title?.middle ?? 0))).toBeLessThanOrEqual(1);
  // 20px of padding at the end of the header.
  expect((header?.right ?? 0) - (action?.right ?? 0)).toBeCloseTo(20, 0);
});

test("the sizes pad by 16, 20, and 24px, and a link card takes focus with a ring", async ({
  page,
}) => {
  await visit(page, "/en/card");
  await pick(page, "Sizes");
  const cards = demo(page).locator(".ow-card");
  await expect(cards).toHaveCount(3);
  expect(
    await cards.evaluateAll((els) => els.map((el) => getComputedStyle(el).paddingTop)),
  ).toEqual(["16px", "20px", "24px"]);

  await pick(page, "Link");
  const link = demo(page).getByRole("link", { name: /WordPress/ });
  await expect(link).toHaveClass(/ow-card/);
  await link.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe("2px");
  expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe("none");
});
