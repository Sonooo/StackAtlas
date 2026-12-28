import { expect, test } from "@playwright/test";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadCatalog } from "../packages/contracts/catalog.ts";
import axe from "axe-core";
test.use({ javaScriptEnabled: true });
test("browse initial catalog, select theme, recover and preserve keyboard navigation", async ({
  page,
}, info) => {
  const dist = resolve("apps/portal/dist");
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    expect(url.origin).toBe("http://atlas.test");
    const file = dist + url.pathname + "index.html";
    expect(existsSync(file), file).toBeTruthy();
    await route.fulfill({ contentType: "text/html", body: readFileSync(file) });
  });
  await page.goto("http://atlas.test/");
  await page.screenshot({ path: info.outputPath("portal.png") });
  await page.addScriptTag({ content: axe.source });
  expect(
    await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => v.id),
    ),
  ).toEqual([]);
  await page.getByLabel("Theme").selectOption("dark");
  await page.getByRole("link", { name: /DevOps.*components/ }).click();
  await expect(page.getByLabel("Theme")).toHaveValue("dark");
  await page.getByRole("link", { name: /TaskFlow workspace/ }).click();
  await expect(page).toHaveURL(/components\/workspace/);
  await page.getByRole("link", { name: "TaskFlow build guide" }).click();
  for (const { meta } of loadCatalog(process.cwd())) {
    const path = "/r/0.1.0/components/" + meta.id + "/";
    await expect(page.locator('a[href="' + path + '"]')).toHaveCount(1);
    expect(existsSync(dist + path + "index.html")).toBe(true);
  }
  await page.getByRole("link", { name: "StackAtlas", exact: true }).click();
  await page.keyboard.press("/");
  await page.keyboard.type("nothing-matches");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("No matching components");
  await page.locator("#clear").click();
  await page.setViewportSize({ width: 320, height: 820 });
  await page.locator("#menu summary").click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu summary")).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
