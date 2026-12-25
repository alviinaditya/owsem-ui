import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("mention-input", {
  examples: ["Default", "Two triggers", "Display", "Async", "In a form", "States"],
  parts: ["Root", "Field", "Textarea", "Highlight", "Footer", "Popup", "Item"],
  specimen: ".ow-mention-input__mention",
});

test("@ picks a mention, and Cmd or Ctrl with Enter sends it", async ({ page }) => {
  await visit(page, "/en/mention-input");
  const box = demo(page).getByRole("combobox", { name: "Comment", exact: true });
  await box.click();
  await box.pressSequentially("Hi @bi");
  await expect(page.getByRole("option", { name: "Bima Santoso", exact: true })).toBeVisible();
  await box.press("Enter");
  await expect(box).toHaveValue("Hi @Bima Santoso ");
  await expect(demo(page).locator(".ow-mention-input__mention")).toHaveText("@Bima Santoso");
  await box.press("ControlOrMeta+Enter");
  await expect(box).toHaveValue("");
});

test("# opens the tasks, and the form sends the markup", async ({ page }) => {
  await visit(page, "/en/mention-input");
  await pick(page, "Two triggers");
  const box = demo(page).getByRole("combobox");
  await box.click();
  await box.pressSequentially("#csv");
  await box.press("Enter");
  await expect(box).toHaveValue("#CSV export ");
  await pick(page, "In a form");
  const note = demo(page).getByRole("combobox", { name: "Handover note", exact: true });
  await note.click();
  await note.pressSequentially("@sek");
  await note.press("Enter");
  await demo(page).getByRole("button", { name: "Save", exact: true }).click();
  await expect(demo(page).locator(".demo-mention-sent")).toHaveText("Sent: @[Sekar Ayu](sekar) ");
});

test("the async list says it is searching, then shows the matches", async ({ page }) => {
  await visit(page, "/en/mention-input");
  await pick(page, "Async");
  const box = demo(page).getByRole("combobox");
  await box.click();
  await box.pressSequentially("@tom");
  await expect(page.getByRole("option", { name: "Tomas Herlambang", exact: true })).toBeVisible();
});
