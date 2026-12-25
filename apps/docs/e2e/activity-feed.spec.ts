import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("activity-feed", {
  examples: ["Default", "Notifications", "Inbox", "Compact", "Empty"],
  parts: ["Root", "GroupLabel", "Item", "Avatar", "Content", "Excerpt", "Time"],
  specimen: ".ow-activity-feed__item",
});

test("the filter keeps only its kind", async ({ page }) => {
  await visit(page, "/en/activity-feed");
  const items = demo(page).getByRole("listitem");
  await expect(items).toHaveCount(6);
  await demo(page).getByRole("button", { name: "Comments", exact: true }).click();
  await expect(items).toHaveCount(3);
});

test("mark all clears the unread, and the inbox opens a message", async ({ page }) => {
  await visit(page, "/en/activity-feed");
  await pick(page, "Notifications");
  const unread = demo(page).locator(".ow-activity-feed__item[data-unread]");
  await expect(unread).toHaveCount(2);
  await demo(page).getByRole("button", { name: "Mark all as read", exact: true }).click();
  await expect(unread).toHaveCount(0);
  await pick(page, "Inbox");
  await expect(demo(page).getByText("Nothing selected", { exact: true })).toBeVisible();
  await demo(page)
    .getByRole("button", { name: /Bima Santoso/ })
    .click();
  await expect(demo(page).locator(".demo-activity-detail .ow-mention-input__mention")).toHaveText(
    "@Sekar Ayu",
  );
});
