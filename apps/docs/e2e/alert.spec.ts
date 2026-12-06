import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("alert", {
  examples: ["Default", "Tones", "Sizes", "Actions", "Message only"],
  parts: ["Root", "Icon", "Title", "Description", "Actions"],
  specimen: ".ow-alert",
});

test("every tone has its tint and its role: critical is an alert, the rest a status", async ({
  page,
}) => {
  await visit(page, "/en/alert");
  await pick(page, "Tones");
  const alerts = demo(page).locator(".ow-alert");
  await expect(alerts).toHaveCount(5);
  expect(await alerts.evaluateAll((els) => els.map((el) => el.getAttribute("role")))).toEqual([
    "status",
    "status",
    "status",
    "status",
    "alert",
  ]);
  const fills = await alerts.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(new Set(fills).size).toBe(5);
  await expect(demo(page).getByRole("alert")).toContainText("Deploy failed");
  // Each tone's icon is hidden from screen readers; the title carries the message.
  const hidden = await alerts
    .locator(".ow-alert__icon")
    .evaluateAll((els) => els.map((el) => el.getAttribute("aria-hidden")));
  expect(hidden).toEqual(["true", "true", "true", "true", "true"]);
});

test("Dismiss removes the alert, and the page can bring it back", async ({ page }) => {
  await visit(page, "/en/alert");
  await pick(page, "Actions");
  const notice = demo(page).getByRole("status").filter({ hasText: "It is just you here" });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Dismiss" }).click();
  await expect(notice).toHaveCount(0);
  await expect(demo(page)).toContainText("Message dismissed.");
  await demo(page).getByRole("button", { name: "Show again" }).click();
  await expect(
    demo(page).getByRole("status").filter({ hasText: "It is just you here" }),
  ).toBeVisible();
});
