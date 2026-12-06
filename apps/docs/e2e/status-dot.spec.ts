import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("status-dot", {
  examples: ["Default", "Tones", "Sizes", "Ping", "Named"],
  parts: ["Root"],
  specimen: ".ow-status-dot",
});

test("a dot beside its label is hidden; a dot alone is an image with its name", async ({
  page,
}) => {
  await visit(page, "/en/status-dot");
  await expect(demo(page).locator(".ow-status-dot")).toHaveAttribute("aria-hidden", "true");
  await expect(demo(page)).toContainText("Online");
  await pick(page, "Named");
  const servers = demo(page).getByRole("list", { name: "Servers" });
  await expect(servers.getByRole("img")).toHaveCount(3);
  await expect(servers.getByRole("img", { name: "Degraded" })).toHaveAttribute(
    "data-tone",
    "warning",
  );
});

test("ping sends a wave out of the dot, and reduced motion stops it", async ({ page }) => {
  await visit(page, "/en/status-dot");
  await pick(page, "Ping");
  const dot = demo(page).locator(".ow-status-dot").first();
  const wave = () => dot.evaluate((el) => getComputedStyle(el, "::before").animationName);
  expect(await wave()).toBe("ow-status-dot-ping");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(wave).toBe("none");
  const box = await dot.evaluate((el) => [
    el.getBoundingClientRect().width,
    el.getBoundingClientRect().height,
  ]);
  expect(box).toEqual([8, 8]);
});
