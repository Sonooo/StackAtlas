import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import axe from "axe-core";

const dist = resolve("apps/portal/dist");
const serve = async (page: import("@playwright/test").Page) => {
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

async function checkA11yAndReflow(page: import("@playwright/test").Page) {
  await page.addScriptTag({ content: axe.source });
  for (const theme of ["light", "dark"] as const) {
    await page.getByLabel("Theme").selectOption(theme);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    );
    expect(violations).toEqual([]);
  }
}

test("CLI, stacks and add-ons hub passes accessibility and reflow", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serve(page);
  await page.goto("http://atlas.test/r/0.1.0/cli/");
  await expect(
    page.getByRole("heading", { level: 1, name: "CLI, stacks & add-ons" }),
  ).toBeVisible();
  await expect(page.getByText("minimal-api-0.1.0.zip").first()).toBeVisible();
  await expect(
    page.getByText("npx create-stackatlas add password-reset"),
  ).toBeVisible();
  await checkA11yAndReflow(page);
  expect(external).toEqual([]);
  await context.close();
});

test("architecture picker updates recommendation and ADR preview cleanly", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serve(page);
  await page.goto("http://atlas.test/r/0.1.0/tools/architecture/");
  await page.getByLabel("Application type").selectOption("api");
  await page.getByLabel("Infrastructure preference").selectOption("nodocker");
  await expect(page.locator("#adp-rec-title")).toHaveText(
    "Minimal Single-Service API",
  );
  await expect(page.locator("#adp-adr")).toContainText("minimal-api");
  await page.getByLabel("Audit & compliance").selectOption("audit");
  await expect(page.locator("#adp-adr")).toContainText("audit-log");
  await checkA11yAndReflow(page);
  expect(external).toEqual([]);
  await context.close();
});

test("launch checklist persists in localStorage and passes accessibility", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serve(page);
  await page.goto("http://atlas.test/r/0.1.0/tools/launch/");
  await page.getByLabel(/No \.env files/).check();
  await expect(page.locator("#ln-summary")).toContainText("1 of 9 checked");
  await page.reload();
  await expect(page.getByLabel(/No \.env files/)).toBeChecked();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator("#ln-summary")).toContainText("0 of 9 checked");
  await checkA11yAndReflow(page);
  expect(external).toEqual([]);
  await context.close();
});

test("capacity calculator computes sizing and passes accessibility", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serve(page);
  await page.goto("http://atlas.test/r/0.1.0/tools/capacity/");
  await page.getByLabel(/Average requests per second/).fill("200");
  await page.getByLabel(/Avg DB query time/).fill("50");
  await expect(page.locator("#cap-out-pool")).toHaveText("80");
  await expect(page.locator("#cap-notes")).toContainText("PgBouncer");
  await checkA11yAndReflow(page);
  expect(external).toEqual([]);
  await context.close();
});

test("failure-mode lab guides render and pass accessibility", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  const external = await serve(page);
  await page.goto("http://atlas.test/r/0.1.0/tools/failures/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Failure-mode lab guides" }),
  ).toBeVisible();
  await expect(page.getByText(/N\+1 SQL queries/)).toBeVisible();
  await checkA11yAndReflow(page);
  expect(external).toEqual([]);
  await context.close();
});
