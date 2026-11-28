import { expect, type Page, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("spotlight-card", {
  examples: ["Default", "Group", "Link", "Recolor", "Glow off"],
  parts: ["Root", "Group", "Glow", "Edge"],
  specimen: ".ow-spotlight-card",
});

const cards = (page: Page) => demo(page).locator(".ow-spotlight-card");
const opacity = (page: Page, card: number, part: "glow" | "edge") =>
  cards(page)
    .nth(card)
    .locator(`.ow-spotlight-card__${part}`)
    .evaluate((el) => Number(getComputedStyle(el).opacity));

test("the pointer lights the card, and the light fades out when it leaves", async ({ page }) => {
  await visit(page, "/en/spotlight-card");
  const card = cards(page).first();
  await expect.poll(() => opacity(page, 0, "edge")).toBe(0);
  await card.hover({ position: { x: 60, y: 40 } });
  await expect(card).toHaveAttribute("data-lit", "");
  await expect.poll(() => opacity(page, 0, "edge")).toBe(1);
  expect(
    Number.parseFloat(await card.evaluate((el) => el.style.getPropertyValue("--_x"))),
  ).toBeCloseTo(60, 0);
  await page.mouse.move(2, 2);
  await expect(card).not.toHaveAttribute("data-lit");
  await expect.poll(() => opacity(page, 0, "edge")).toBe(0);
});

test("in a group, the light of one pointer reaches every card", async ({ page }) => {
  await visit(page, "/en/spotlight-card");
  await pick(page, "Group");
  const group = demo(page).locator(".ow-spotlight-card__group");
  await cards(page)
    .first()
    .hover({ position: { x: 40, y: 30 } });
  await expect(group).toHaveAttribute("data-lit", "");
  await expect.poll(() => opacity(page, 1, "edge")).toBe(1);
  await expect(cards(page).nth(1)).not.toHaveAttribute("data-lit");
});

test("the Link example is one link, reached by keyboard with the focus ring", async ({ page }) => {
  await visit(page, "/en/spotlight-card");
  await pick(page, "Link");
  const link = demo(page).getByRole("link", { name: /Theming guide/ });
  await page.keyboard.press("Tab");
  while (!(await link.evaluate((el) => el === document.activeElement))) {
    await page.keyboard.press("Tab");
  }
  expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
});

test("Glow off draws no light", async ({ page }) => {
  await visit(page, "/en/spotlight-card");
  await pick(page, "Glow off");
  const card = cards(page).first();
  await card.hover({ position: { x: 60, y: 40 } });
  const alpha = await card
    .locator(".ow-spotlight-card__glow")
    .evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
  expect(alpha).toMatch(/\/ 0\)/);
});
