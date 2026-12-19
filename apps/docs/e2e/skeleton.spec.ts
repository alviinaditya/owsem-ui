import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("skeleton", {
  examples: ["Default", "Text", "Card", "Loading region"],
  parts: ["Root", "Line"],
  specimen: ".ow-skeleton",
});

test("text lines are each one line of the text around them tall", async ({ page }) => {
  await visit(page, "/en/skeleton");
  await pick(page, "Text");
  const paragraph = demo(page).locator('.ow-skeleton[data-variant="text"]').nth(1);
  await expect(paragraph.locator(".ow-skeleton__line")).toHaveCount(3);
  // Lines one line box apart, and the stack three line boxes tall.
  const [height, step] = await paragraph.evaluate((el) => {
    const [first, second] = [...el.children].map((line) => line.getBoundingClientRect().top);
    return [el.getBoundingClientRect().height, (second ?? 0) - (first ?? 0)];
  });
  expect(step).toBeGreaterThan(0);
  expect(height).toBeCloseTo(3 * step, 0);
});

test("a loading region is busy while the skeletons show, and says so in its status", async ({
  page,
}) => {
  await visit(page, "/en/skeleton");
  await pick(page, "Loading region");
  const region = demo(page).getByRole("region", { name: "Profile" });
  await expect(region).toHaveAttribute("aria-busy", "true");
  // The avatar's circle and a line for the name and for the role.
  await expect(region.locator(".ow-skeleton")).toHaveCount(3);
  for (const skeleton of await region.locator(".ow-skeleton").all()) {
    await expect(skeleton).toHaveAttribute("aria-hidden", "true");
  }
  await expect(demo(page).getByRole("status")).toHaveText("Loading the profile…");
  const height = () => region.evaluate((el) => el.getBoundingClientRect().height);
  const before = await height();
  await demo(page).getByRole("button", { name: "Finish loading" }).click();
  await expect(region).toHaveAttribute("aria-busy", "false");
  // The skeletons stand in at the content's own height: nothing below moves when it arrives.
  expect(Math.abs((await height()) - before)).toBeLessThanOrEqual(0.5);
  await expect(region.locator(".ow-skeleton")).toHaveCount(0);
  await expect(demo(page).getByRole("status")).toHaveText("Profile loaded.");
});
