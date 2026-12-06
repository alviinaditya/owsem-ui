import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("password-input", {
  examples: ["Default", "Strength", "Requirements", "Levels", "Sizes", "States"],
  parts: ["Root", "Input", "Toggle", "Icon"],
  specimen: ".ow-password-input__toggle",
});

test("the toggle shows and hides the password and keeps the caret in the field", async ({
  page,
}) => {
  await visit(page, "/en/password-input");
  const field = demo(page).getByLabel("Password", { exact: true });
  const toggle = demo(page).getByRole("button", { name: "Show password" });
  await expect(field).toHaveAttribute("type", "password");
  await field.click();
  await field.evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3));
  await toggle.click();
  await expect(field).toHaveAttribute("type", "text");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(field).toBeFocused();
  await page.keyboard.type("X");
  await expect(field).toHaveValue("corXrect horse");
  await toggle.click();
  await expect(field).toHaveAttribute("type", "password");
});

test("the strength follows the password", async ({ page }) => {
  await visit(page, "/en/password-input");
  await pick(page, "Strength");
  const meter = demo(page).getByRole("meter", { name: "Password strength" });
  await expect(meter).not.toHaveAttribute("aria-valuetext");
  const field = demo(page).getByLabel("New password");
  await field.fill("abc");
  await expect(meter).toHaveAttribute("aria-valuetext", "Very weak");
  await field.fill("Correct-Horse-Battery-9");
  await expect(meter).toHaveAttribute("aria-valuetext", "Strong");
  await expect(demo(page).getByRole("status").filter({ hasText: "Strong" })).toHaveCount(1);
});

test("typing a password that meets every rule checks all five requirements", async ({ page }) => {
  await visit(page, "/en/password-input");
  await pick(page, "Requirements");
  const list = demo(page).getByRole("list", { name: "Password requirements" });
  const rules = list.getByRole("listitem");
  await expect(rules).toHaveCount(5);
  await expect(list.locator("[data-met]")).toHaveCount(0);
  const field = demo(page).getByLabel("New password");
  await field.pressSequentially("abc1");
  await expect(rules.nth(2)).toHaveText("Contains a lowercase letter, met");
  await expect(rules.nth(0)).toHaveText("At least 8 characters, not met");
  await field.fill("");
  await field.pressSequentially("Abcdefg1!");
  await expect(list.locator("[data-met]")).toHaveCount(5);
  for (const rule of await rules.all()) await expect(rule).toHaveText(/, met$/);
  await expect(
    demo(page).getByRole("status").filter({ hasText: "At least 1 symbol, met" }),
  ).toHaveCount(1);
  await expect(demo(page).getByRole("meter", { name: "Password strength" })).toHaveAttribute(
    "aria-valuetext",
    "Strong",
  );
});

test("unmet requirements turn critical once the field is left", async ({ page }) => {
  await visit(page, "/en/password-input");
  await pick(page, "Requirements");
  const field = demo(page).getByLabel("New password");
  await field.fill("abc");
  const rules = demo(page)
    .getByRole("list", { name: "Password requirements" })
    .getByRole("listitem");
  await expect(rules.nth(0)).not.toHaveAttribute("data-invalid");
  await field.blur();
  await expect(rules.nth(0)).toHaveAttribute("data-invalid", "");
  await expect(rules.nth(2)).toHaveAttribute("data-met", "");
  await expect(field).toHaveAttribute("aria-invalid", "true");
});
