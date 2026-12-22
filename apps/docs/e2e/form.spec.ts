import { expect, test } from "@playwright/test";
import { demo, pageTests, pick, visit } from "./example-page.ts";

pageTests("form", {
  examples: [
    "Default",
    "On change",
    "Fieldset",
    "Row",
    "Zod",
    "Yup",
    "React Hook Form",
    "TanStack Form",
  ],
  parts: ["Root"],
  specimen: ".ow-form",
});

test("a submit focuses the first invalid field, and lands a server's error on its field", async ({
  page,
}) => {
  await visit(page, "/en/form");
  const email = demo(page).getByRole("textbox", { name: "Email" });
  const username = demo(page).getByRole("textbox", { name: "Username" });
  const submit = demo(page).getByRole("button", { name: "Sign up" });
  await submit.click();
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");

  await email.fill("ana@owsem.dev");
  await username.fill("admin");
  await submit.click();
  const taken = demo(page).getByText("That name is taken.");
  await expect(taken).toBeVisible();
  await expect(username).toBeFocused();
  await username.fill("admin7");
  await expect(taken).toHaveCount(0);
  await submit.click();
  await expect(demo(page).getByText("Your account is ready.")).toBeVisible();
});

test("on change checks as you type, and on submit waits for the first submit", async ({ page }) => {
  await visit(page, "/en/form");
  // The default waits: typing a bad address says nothing yet.
  const first = demo(page).getByRole("textbox", { name: "Email" });
  await first.pressSequentially("ana@");
  await expect(first).not.toHaveAttribute("aria-invalid");
  await pick(page, "On change");
  const email = demo(page).getByRole("textbox", { name: "Email" });
  await email.pressSequentially("ana@");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(demo(page).getByText("doesn't look like an email")).toBeVisible();
});

test("a Fieldset inside a Form names its group", async ({ page }) => {
  await visit(page, "/en/form");
  await pick(page, "Fieldset");
  await expect(demo(page).getByRole("group", { name: "Profile" })).toBeVisible();
});

for (const title of ["Zod", "Yup", "React Hook Form", "TanStack Form"]) {
  test(`${title}: errors on submit, checks on change after it, then saves`, async ({ page }) => {
    await visit(page, "/en/form");
    await pick(page, title);
    const stage = demo(page);
    const username = stage.getByRole("textbox", { name: "Username" });
    const email = stage.getByRole("textbox", { name: "Email" });
    const role = stage.getByRole("combobox", { name: "Role" });
    const terms = stage.getByRole("checkbox", { name: "I accept the terms" });
    const submit = stage.getByRole("button", { name: "Sign up" });
    const errors = stage.locator(".ow-field__error");

    // Nothing is checked before the first submit.
    await username.fill("an");
    await expect(username).not.toHaveAttribute("aria-invalid");
    await username.fill("");

    await submit.click();
    await expect(errors).toHaveText([
      "Use 3 to 20 characters.",
      "Enter a valid email address.",
      "Choose your role.",
      "Accept the terms to continue.",
    ]);
    for (const control of [username, email, role, terms]) {
      await expect(control).toHaveAttribute("aria-invalid", "true");
    }
    await expect(username).toBeFocused();

    await username.fill("an");
    await expect(stage.getByText("Use 3 to 20 characters.")).toBeVisible();
    await username.fill("ana_7");
    await expect(username).not.toHaveAttribute("aria-invalid");
    await email.fill("ana@owsem.dev");
    await expect(email).not.toHaveAttribute("aria-invalid");

    // With the text fields right, a submit goes to the Select, then to the Checkbox.
    await submit.click();
    await expect(role).toBeFocused();
    await role.click();
    await page.getByRole("option", { name: "Developer" }).click();
    await expect(role).not.toHaveAttribute("aria-invalid");
    await submit.click();
    await expect(terms).toBeFocused();
    await terms.click();
    await expect(errors).toHaveCount(0);

    await submit.click();
    await expect(stage.getByText("Your account is ready.")).toBeVisible();
  });
}

for (const title of ["Zod", "Yup", "React Hook Form", "TanStack Form"]) {
  test(`${title}: a first submit focuses the Select, then the Checkbox, when they come first`, async ({
    page,
  }) => {
    await visit(page, "/en/form");
    await pick(page, title);
    const stage = demo(page);
    await stage.getByRole("textbox", { name: "Username" }).fill("ana");
    await stage.getByRole("textbox", { name: "Email" }).fill("ana@owsem.dev");
    const submit = stage.getByRole("button", { name: "Sign up" });
    const role = stage.getByRole("combobox", { name: "Role" });
    await submit.click();
    await expect(role).toBeFocused();

    await pick(page, "Default");
    await pick(page, title);
    await stage.getByRole("textbox", { name: "Username" }).fill("ana");
    await stage.getByRole("textbox", { name: "Email" }).fill("ana@owsem.dev");
    await role.click();
    await page.getByRole("option", { name: "Developer" }).click();
    await submit.click();
    await expect(stage.getByRole("checkbox", { name: "I accept the terms" })).toBeFocused();
  });
}
