import { test, expect } from "@playwright/test";
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import axe from "axe-core";
import { loadCatalog } from "../packages/contracts/catalog.ts";
declare global {
  interface Window {
    axe: typeof axe;
  }
}
const pageUrl = pathToFileURL(
  resolve("apps/portal/dist/r/0.1.0/components/workspace/index.html"),
).href;
test("reconstructs C01 without repository dependencies or a web server", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) external.push(r.url());
  });
  await page.goto(pageUrl);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "TaskFlow workspace",
  );
  const commands = await page.locator("[data-command] code").allTextContents();
  expect(commands).toEqual(["npm ci", "npm run build", "npm test"]);
  const sources = await page.locator("[data-source]").evaluateAll((nodes) =>
    nodes.map((n) => ({
      path: n.getAttribute("data-source")!,
      text: n.textContent!,
    })),
  );
  const { meta } = loadCatalog(process.cwd()).find(
    (r) => r.meta.id === "workspace",
  )!;
  expect(sources.map((s) => s.path)).toEqual(meta.files);
  const root = mkdtempSync(join(tmpdir(), "TaskFlow C01 "));
  try {
    for (const { path, text } of sources) {
      const file = join(root, path);
      expect(text, path).toBe(
        readFileSync(join("starters/taskflow", path), "utf8"),
      );
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
    // Run only fixed commands, never evaluate article text.
    for (const args of [
      ["ci", "--prefer-offline", "--no-audit", "--no-fund"],
      ["run", "build"],
      ["test"],
    ]) {
      execFileSync(process.execPath, [process.env.npm_execpath!, ...args], {
        cwd: root,
        stdio: "inherit",
        timeout: 90000,
      });
    }
    expect(external).toEqual([]);
  } finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 4 });
  }
});
test("keyboard navigation, reflow and accessibility of static article", async ({
  browser,
}, testInfo) => {
  const page = await browser.newPage({ javaScriptEnabled: true });
  await page.goto(pageUrl);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#recipe$/);
  await page.addScriptTag({ content: axe.source });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: testInfo.outputPath(colorScheme + ".png") });
    const failures = await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.nodes.map((n) => n.target),
      ]),
    );
    expect(failures).toEqual([]);
  }
  await page.close();
});
