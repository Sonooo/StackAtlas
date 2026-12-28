import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import axe from "axe-core";

const dist = resolve("apps/portal/dist");
const serveStatic = async (page: import("@playwright/test").Page) => {
  const external: string[] = [];
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://atlas.test") {
      external.push(url.href);
      await route.abort();
      return;
    }
    const file = dist + url.pathname + "index.html";
    expect(existsSync(file), file).toBeTruthy();
    await route.fulfill({ contentType: "text/html", body: readFileSync(file) });
  });
  return external;
};

test("renders static seeded tasks without JavaScript", async ({ page }) => {
  const external = await serveStatic(page);
  await page.goto("http://atlas.test/r/0.1.0/starters/taskflow/demo/");
  await expect(
    page.getByRole("heading", { level: 1, name: "TaskFlow interactive demo" }),
  ).toBeVisible();
  await expect(page.getByText("Review launch checklist")).toBeVisible();
  await expect(page.getByText("Draft announcement")).toBeVisible();
  await expect(page.getByText("Collect feedback")).toBeVisible();
  await expect(page.getByText(/JavaScript is disabled/i)).toBeVisible();
  expect(external).toEqual([]);
});

test("supports offline CRUD, filtering, persistence, reset, reflow and accessibility", async ({
  browser,
}, info) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serveStatic(page);

  await page.goto("http://atlas.test/");
  await page.getByRole("link", { name: "Try live demo" }).click();
  await expect(page).toHaveURL(/\/r\/0\.1\.0\/starters\/taskflow\/demo\/$/);
  await expect(page.locator("#tf-count-total")).toHaveText("3");

  // Accessibility & reflow in light and dark themes
  await page.addScriptTag({ content: axe.source });
  for (const theme of ["light", "dark"] as const) {
    await page.getByLabel("Theme").selectOption(theme);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.screenshot({ path: info.outputPath(`demo-${theme}.png`) });
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    );
    expect(violations).toEqual([]);
  }
  await page.getByLabel("Theme").selectOption("light");

  // Validation error on empty task title
  await page.locator("#tf-add-box summary").click();
  await page.getByRole("button", { name: "Create task" }).click();
  await expect(page.locator("#tf-task-err")).toHaveText(
    "Task title is required.",
  );

  // Create task and verify counts + simulated API payload
  await page.getByLabel("Task title").fill("Ship static demo");
  await page
    .getByLabel("Priority", { exact: true })
    .first()
    .selectOption("high");
  await page.getByLabel("Due date (UTC)").fill("2020-01-01");
  await page.getByRole("button", { name: "Create task" }).click();
  await expect(
    page.locator("#tf-list").getByText("Ship static demo", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("#tf-count-total")).toHaveText("4");
  await expect(page.locator("#tf-count-overdue")).toHaveText("2");
  await page.locator("#tf-inspector summary").click();
  await expect(page.locator("#tf-payload")).toContainText(
    "POST /api/v1/projects/",
  );

  // Edit task and clear due date
  await page.getByRole("button", { name: "Edit Ship static demo" }).click();
  await page.getByLabel("Edit task title").fill("Shipped static demo");
  await page.getByRole("button", { name: "Clear date" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.locator("#tf-list").getByText("Shipped static demo", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("#tf-count-overdue")).toHaveText("1");

  // Quick status change updates completed count
  await page.getByLabel("Status for Shipped static demo").selectOption("done");
  await expect(page.locator("#tf-count-completed")).toHaveText("2");

  // Reload preserves localStorage data and URL filters
  await page.getByLabel("Search tasks").fill("Shipped");
  await expect(page).toHaveURL(/q=Shipped/);
  await page.reload();
  await expect(page.getByLabel("Search tasks")).toHaveValue("Shipped");
  await expect(
    page.locator("#tf-list").getByText("Shipped static demo", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator("#tf-list")
      .getByText("Review launch checklist", { exact: true }),
  ).toBeHidden();

  // Empty filter recovery
  await page.getByLabel("Search tasks").fill("no-such-task-xyz");
  await expect(
    page.getByText("No tasks match the active filters."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator("#tf-count-total")).toHaveText("4");

  // Create and delete a project
  await page.locator("#tf-new-proj-box summary").click();
  await page.getByLabel("Project name").fill("Sandbox project");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.locator("#tf-active-name")).toHaveText("Sandbox project");
  await expect(page.locator("#tf-count-total")).toHaveText("0");
  await page.getByRole("button", { name: "Delete selected project" }).click();
  await page.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(page.locator("#tf-active-name")).toHaveText("Product launch");

  // Reset restores bundled seed
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("button", { name: "Yes, reset demo" }).click();
  await expect(page.locator("#tf-count-total")).toHaveText("3");
  await expect(
    page.locator("#tf-list").getByText("Shipped static demo", { exact: true }),
  ).toBeHidden();
  await expect(page.getByRole("status")).toContainText("Demo data reset");

  expect(external).toEqual([]);
  await context.close();
});
