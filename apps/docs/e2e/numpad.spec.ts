import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("numpad", {
  examples: ["Default", "Cash", "PIN", "Quantity", "With an Input", "Sizes", "States"],
  parts: ["Root", "Display", "Keys", "Key", "Clear", "Decimal", "Backspace"],
  specimen: ".ow-numpad",
});

const display = ".ow-numpad__display";

test("tapping keys and typing on a keyboard fill the display", async ({ page }) => {
  await visit(page, "/en/numpad");
  const pad = demo(page).getByRole("group", { name: "Amount" });
  await pad.getByRole("button", { name: "4", exact: true }).click();
  await pad.getByRole("button", { name: "2", exact: true }).click();
  await expect(pad.locator(display)).toHaveText("42");
  await page.keyboard.type("15");
  await expect(pad.locator(display)).toHaveText("4,215");
  await page.keyboard.press("Backspace");
  await expect(pad.locator(display)).toHaveText("421");
  await page.keyboard.press("Escape");
  await expect(pad.locator(display)).toHaveText("0");
});

test("cash shows the change due, from the keys and the quick amounts", async ({ page }) => {
  await visit(page, "/en/numpad");
  await pick(page, "Cash");
  const pad = demo(page).getByRole("group", { name: "Cash received" });
  for (const name of ["9", "0", "000"]) {
    await pad.getByRole("button", { name, exact: true }).click();
  }
  await expect(pad.locator(display)).toHaveText(/90\.000/);
  await expect(demo(page).getByText(/2\.500/)).toBeVisible();
  await demo(page).getByRole("button", { name: "100.000" }).click();
  await expect(demo(page).getByText(/12\.500/)).toBeVisible();
  await demo(page).getByRole("button", { name: "Exact amount" }).click();
  await expect(pad.locator(display)).toHaveText(/87\.500/);
});

test("a wrong PIN empties the dots and says so; the right one is accepted", async ({ page }) => {
  await visit(page, "/en/numpad");
  await pick(page, "PIN");
  const pad = demo(page).getByRole("group", { name: "Cashier PIN" });
  await pad.getByRole("button", { name: "1", exact: true }).click();
  await page.keyboard.type("11111");
  await expect(demo(page).getByText("Wrong PIN. Try again.")).toBeVisible();
  await expect(pad.locator(display)).toHaveText("0 of 6 digits");
  await page.keyboard.type("123456");
  await expect(demo(page).getByText("PIN accepted.")).toBeVisible();
  await expect(pad.locator(".ow-numpad__dot[data-filled]")).toHaveCount(6);
});

test("a quantity takes a decimal", async ({ page }) => {
  await visit(page, "/en/numpad");
  await pick(page, "Quantity");
  const pad = demo(page).getByRole("group", { name: "Weight in kilograms" });
  await expect(pad.locator(display)).toHaveText("1.5 kg");
  await pad.getByRole("button", { name: "Delete" }).click();
  await expect(pad.locator(display)).toHaveText("1. kg");
  await page.keyboard.type("25");
  await expect(pad.locator(display)).toHaveText("1.25 kg");
});

test("the keypad and the Input share one value", async ({ page }) => {
  await visit(page, "/en/numpad");
  await pick(page, "With an Input");
  const input = demo(page).getByRole("textbox", { name: "Table number" });
  await demo(page).getByRole("button", { name: "7", exact: true }).click();
  await expect(input).toHaveValue("7");
  await input.fill("12a3456");
  await expect(input).toHaveValue("123");
  await demo(page).getByRole("button", { name: "Delete" }).click();
  await expect(input).toHaveValue("12");
});

test("nothing on the page overflows a phone's width", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "desktop", "a phone check");
  await visit(page, "/en/numpad");
  await pick(page, "Cash");
  const pad = demo(page).locator(".ow-numpad");
  const [box, width] = await Promise.all([
    pad.boundingBox(),
    page.evaluate(() => window.innerWidth),
  ]);
  expect((box?.x ?? 0) + (box?.width ?? width + 1)).toBeLessThanOrEqual(width);
});
