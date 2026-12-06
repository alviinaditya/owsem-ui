import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("badge", {
  examples: ["Default", "Tones", "Sizes", "Icon and dot", "In a list"],
  parts: ["Root", "Dot"],
  specimen: ".ow-badge",
});

test("each tone says its status in words, and the sizes are 20, 24, and 28px pills", async ({
  page,
}) => {
  await visit(page, "/en/badge");
  await pick(page, "Tones");
  const badges = demo(page).locator(".ow-badge");
  await expect(badges).toHaveText(["Pending", "Primary", "Active", "Suspended", "Failed"]);
  expect(await badges.evaluateAll((els) => els.map((el) => el.getAttribute("data-tone")))).toEqual([
    "neutral",
    "accent",
    "good",
    "warning",
    "critical",
  ]);
  await pick(page, "Sizes");
  const sizes = demo(page).locator(".ow-badge");
  expect(
    await sizes.evaluateAll((els) =>
      els.map((el) => [el.getBoundingClientRect().height, getComputedStyle(el).borderRadius]),
    ),
  ).toEqual([
    [20, "999px"],
    [24, "999px"],
    [28, "999px"],
  ]);
});

test("a dot leads the text in the badge's tone, hidden from screen readers", async ({ page }) => {
  await visit(page, "/en/badge");
  await pick(page, "Icon and dot");
  const healthy = demo(page).locator(".ow-badge", { hasText: "Healthy" });
  const dot = healthy.locator(".ow-status-dot");
  await expect(dot).toHaveAttribute("aria-hidden", "true");
  await expect(dot).toHaveAttribute("data-tone", "good");
  const live = demo(page).locator(".ow-badge", { hasText: "Streaming" }).locator(".ow-status-dot");
  await expect(live).toHaveClass(/ow-status-dot--ping/);
  expect(await live.evaluate((el) => getComputedStyle(el, "::before").animationName)).toBe(
    "ow-status-dot-ping",
  );
});
