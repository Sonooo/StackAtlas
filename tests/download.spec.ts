import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import axe from "axe-core";

const dist = resolve("apps/portal/dist");
const zipPath = dist + "/r/0.1.0/downloads/taskflow-0.1.0.zip";
const manifestPath = dist + "/r/0.1.0/downloads/taskflow-0.1.0.json";

test("publishes verifiable ZIP download and optional Neon guide without JS", async ({
  page,
}) => {
  expect(existsSync(zipPath)).toBe(true);
  expect(existsSync(manifestPath)).toBe(true);
  const zipBytes = readFileSync(zipPath);
  const actualSha = createHash("sha256").update(zipBytes).digest("hex");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    sha256: string;
    bytes: number;
    fileCount: number;
  };
  expect(manifest.sha256).toBe(actualSha);
  expect(manifest.bytes).toBe(zipBytes.byteLength);

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    expect(url.origin).toBe("http://atlas.test");
    const file = dist + url.pathname + "index.html";
    expect(existsSync(file), file).toBeTruthy();
    await route.fulfill({ contentType: "text/html", body: readFileSync(file) });
  });
  await page.goto("http://atlas.test/r/0.1.0/starters/taskflow/");
  await expect(
    page.locator('a[href="/r/0.1.0/downloads/taskflow-0.1.0.zip"]'),
  ).toHaveAttribute("download", "taskflow-0.1.0.zip");
  await expect(page.locator("#tf-zip-sha256")).toHaveText(actualSha);
  await expect(page.getByText(manifest.bytes + " bytes")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Option B · Optional hosted Neon/i }),
  ).toBeVisible();
});

test("build guide passes accessibility and reflow in light and dark themes", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: true });
  const page = await context.newPage();
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    expect(url.origin).toBe("http://atlas.test");
    const file = dist + url.pathname + "index.html";
    expect(existsSync(file), file).toBeTruthy();
    await route.fulfill({ contentType: "text/html", body: readFileSync(file) });
  });
  await page.goto("http://atlas.test/r/0.1.0/starters/taskflow/");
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
  await context.close();
});
