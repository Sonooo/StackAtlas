import { chromium, firefox, webkit, type Page } from "@playwright/test";
import axe from "axe-core";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { servePortal } from "./site.ts";

async function inspect(page: Page, label: string) {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    assert(overflow <= 0, label + " overflow " + overflow + " at " + width);
  }
  await page.evaluate(() => {
    document.documentElement.style.zoom = "2";
  });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    label + " zoom overflow",
  );
  await page.evaluate(() => {
    document.documentElement.style.zoom = "";
  });
  if (page.context().browser()?.browserType().name() === "chromium") {
    if (!(await page.evaluate(() => Boolean(window.axe))))
      await page.addScriptTag({ content: axe.source });
    const violations = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.impact,
        v.nodes[0]?.target,
      ]),
    );
    assert.deepEqual(violations, [], label + " " + JSON.stringify(violations));
  }
}
export async function taskFlowAccess(origin: string) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ baseURL: origin, bypassCSP: true });
    await page.goto("/register");
    await page.getByLabel("Display name").waitFor();
    await inspect(page, "Registration");
    const email = randomUUID() + "@example.test",
      password = randomUUID();
    await page.getByLabel("Display name").fill("Tester");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByLabel("Password").press("Enter");
    await page.waitForURL("**/login?created");
    await page.getByLabel("Email").waitFor();
    await inspect(page, "Login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByLabel("Password").press("Enter");
    await page.getByLabel("Project name").waitFor();
    await inspect(page, "Dashboard");
    await page.getByLabel("Project name").fill("Accessibility");
    await page.getByLabel("Project name").press("Enter");
    await page.getByLabel("Title", { exact: true }).waitFor();
    await inspect(page, "Task board");
    console.log("TaskFlow keyboard, axe and reflow passed");
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  const site = await servePortal();
  const base = site.origin + "/r/0.1.0/";
  const options = [
    "chromium",
    "firefox",
    "webkit",
    ...(process.argv.includes("--desktop") ? ["chrome", "msedge"] : []),
  ];
  let failures = 0;
  try {
    for (const engine of options) {
      const browser = await (
        engine === "webkit" ? webkit : engine === "firefox" ? firefox : chromium
      ).launch(
        ["chrome", "msedge"].includes(engine) ? { channel: engine } : {},
      );
      try {
        const page = await browser.newPage();
        const remote = new Set<string>();
        await page.route("**/*", (route) => {
          const origin = new URL(route.request().url()).origin;
          if (origin === site.origin) return route.continue();
          remote.add(origin);
          return route.abort();
        });
        for (const url of [
          site.origin + "/",
          base + "docs/",
          base + "components/project-roles/",
          base + "starters/taskflow/",
          base + "starters/taskflow/demo/",
          base + "offline/",
          base + "wizard/",
        ]) {
          await page.goto(url);
          await inspect(page, url);
        }
        await page.locator('[name="slug"]').press("Enter");
        await page.locator("#save").waitFor({ timeout: 10000 });
        assert(
          await page
            .locator("#save")
            .evaluate((el) => el === document.activeElement),
        );
        const waiting = page.waitForEvent("download");
        await page.keyboard.press("Enter");
        const file = await (await waiting).path();
        assert(
          readFileSync(file).equals(
            readFileSync(
              "apps/portal/dist/r/0.1.0/downloads/taskflow-0.1.0.zip",
            ),
          ),
        );
        assert.equal(remote.size, 0);
        console.log(engine, browser.version(), "PASS");
      } catch (error) {
        console.error(engine, browser.version(), String(error));
        failures++;
      } finally {
        await browser.close();
      }
    }
  } finally {
    site.close();
  }
  assert.equal(failures, 0);
}
