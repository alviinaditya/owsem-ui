import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("textarea", {
  examples: ["Default", "Sizes", "Rows", "In a Field", "States"],
  parts: ["Root"],
  specimen: ".ow-textarea",
});

test("it grows with each line and stops at maxRows", async ({ page }) => {
  await visit(page, "/en/textarea");
  const note = demo(page).getByRole("textbox", { name: "Note" });
  const height = () => note.evaluate((el) => el.getBoundingClientRect().height);
  const empty = await height();
  await note.fill("one\ntwo\nthree\nfour\nfive");
  expect(await height()).toBeGreaterThan(empty);

  await pick(page, "Rows");
  const message = demo(page).getByRole("textbox", { name: "Message" });
  const lines = () =>
    message.evaluate((el) => {
      const style = getComputedStyle(el);
      const text = el.clientHeight - 2 * Number.parseFloat(style.paddingTop);
      return Math.round(text / Number.parseFloat(style.lineHeight));
    });
  expect(await lines()).toBeGreaterThanOrEqual(4);
  await message.fill("1\n2\n3\n4\n5\n6\n7\n8");
  expect(await lines()).toBe(5);
  expect(await message.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
});

test("in a Field, a short reason is invalid and the error replaces the description", async ({
  page,
}) => {
  await visit(page, "/en/textarea");
  await pick(page, "In a Field");
  const reason = demo(page).getByRole("textbox", { name: "Reason for cancelling" });
  await expect(demo(page).getByText("We read every one")).toBeVisible();
  await reason.pressSequentially("Too pricey");
  await expect(reason).toHaveAttribute("aria-invalid", "true");
  await expect(demo(page).getByText("Write at least 20 characters.")).toBeVisible();
  await reason.pressSequentially(" for a small team like ours");
  await expect(reason).not.toHaveAttribute("aria-invalid");
});
