import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
async function account(page: Page, name: string) {
  const password = randomUUID();
  await page.goto("/register");
  await page.getByLabel("Display name").fill(name);
  await page.getByLabel("Email").fill(name + "@example.test");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("status")).toHaveText(/Account created/);
  await page.getByLabel("Email").fill(name + "@example.test");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "My projects" }),
  ).toBeVisible();
}
test("an owner shares a project, a mobile member edits a task and removal revokes access", async ({
  browser,
  page: a,
  baseURL,
}, info) => {
  const b = await browser.newPage({
    baseURL,
    viewport: { width: 320, height: 800 },
  });
  await account(a, "Ari");
  await account(b, "Sam");
  await a.getByLabel("Project name").fill("Release");
  await a.getByRole("button", { name: "Create project" }).click();
  await a.getByText("Project settings & members").click();
  await a.getByLabel("Member email").fill("sam@example.test");
  await a.getByRole("button", { name: "Add member" }).click();
  await expect(a.getByText("Member added")).toBeVisible();
  await a.getByLabel("Title", { exact: true }).fill("Ship prototype");
  await a
    .getByRole("combobox", { name: "Priority", exact: true })
    .selectOption("high");
  await a.getByLabel("Due date").fill("2020-01-02");
  await a.getByRole("button", { name: "Add task" }).click();
  await expect(a.getByText("Ship prototype")).toBeVisible();
  await a.screenshot({ path: info.outputPath("project.png") });
  await b.reload();
  await b.getByRole("link", { name: /overdue/i }).click();
  await b.getByLabel("Filter priority").selectOption("high");
  await b.getByRole("button", { name: "Apply" }).click();
  await expect(b).toHaveURL(/priority=high/);
  await expect(b.getByText("Project settings & members")).toHaveCount(0);
  await b.getByText("Ship prototype").click();
  await expect(b.getByRole("heading", { name: "Edit task" })).toBeVisible();
  await b
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("done");
  await b.getByLabel("Due date").fill("");
  await expect(
    b.getByRole("combobox", { name: "Status", exact: true }),
  ).toHaveValue("done");
  await b.getByText("Save changes").click();
  await expect(b.getByText(/No matching tasks/)).toBeVisible();
  await expect(b.getByLabel("Filter priority")).toHaveValue("high");
  await b.getByRole("button", { name: "Reset" }).click();
  await expect(
    b.getByRole("link", { name: /Ship prototype.*done/i }),
  ).toBeVisible();
  expect(await b.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  a.on("dialog", (d) => d.accept());
  await a.getByRole("button", { name: "Remove" }).click();
  await expect(a.getByText("Member removed")).toBeVisible();
  await b.reload();
  await expect(b.getByRole("alert")).toContainText("Project not found");
  await b.getByRole("button", { name: "Log out" }).click();
  await expect(b).toHaveURL(/login/);
  await b.close();
});
