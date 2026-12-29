import { expect, test } from "@playwright/test";
test("offers account creation from the signed out application", async ({
  page,
}) => {
  await page.goto("/register");
  await expect(
    page.getByRole("button", { name: "Create account" }),
  ).toBeVisible();
});
