import { test, expect, firefox, type Page } from "@playwright/test";
import { servePortal } from "./site.ts";
import { readFileSync } from "node:fs";

import { createHash } from "node:crypto";

import { resolve } from "node:path";

import { loadCatalog } from "../packages/contracts/catalog.ts";
import axe from "axe-core";
const root = resolve("apps/portal/dist");
const base = "/r/0.1.0/";
const downloads = root + base + "downloads/";
const sha = (bytes: Uint8Array | string) =>
  createHash("sha256").update(bytes).digest("hex");
let site: string;
let server: Awaited<ReturnType<typeof servePortal>>;
test.beforeAll(async () => {
  server = await servePortal();
  site = server.origin + base;
});
test.afterAll(() => {
  server.close();
});
test.use({ javaScriptEnabled: true });
async function accessible(page: Page) {
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.addScriptTag({ content: axe.source });
  expect(
    await page.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [
        v.id,
        v.nodes[0]?.target,
      ]),
    ),
  ).toEqual([]);
}
test("filters authorization by technology and version and preserves the URL", async ({
  page,
}) => {
  await page.goto(site + "docs/");
  await page.locator("#find").fill("RBAC");
  await page.locator("#facets summary").click();
  for (const value of ["backend", "express", "5"])
    await page.locator('input[value="' + value + '"]').check();
  await page.getByText("Apply filters").click();
  await page.reload();
  await expect(page.locator(".item").first()).toHaveAttribute(
    "data-recipe",
    "project-roles",
  );
  await expect(page.locator('input[value="express"]')).toBeChecked();
  await accessible(page);
  await page.goto(site + "docs/?version=777");
  await expect(page.locator("#constraints")).toContainText("Unsupported");
  await page.goBack();
  await expect(page.locator("#find")).toHaveValue("RBAC");
  const loaded = page.waitForResponse(
    (r) => r.url().endsWith("/pagefind/pagefind.js"),
    { timeout: 8000 },
  );
  await page.goto(site + "docs/?q=taskflow");
  expect((await loaded).ok()).toBeTruthy();
});
test("preserves every highlighted file, denied copy and sandboxed filter reset", async ({
  page,
}) => {
  for (const { meta, sources } of loadCatalog(".")) {
    await page.goto(site + "components/" + meta.id + "/");
    expect(
      await page.locator("[data-source]").allTextContents(),
      meta.id,
    ).toEqual(sources.map((s) => s.text));
  }
  await page.goto(site + "components/task-list/");
  const frame = page.frameLocator("iframe");
  await frame.getByLabel("Title").fill("Ship");
  await frame.getByText("Add task").click();
  await frame.getByLabel("Filter").fill("sh");
  await expect(frame.getByRole("status")).toHaveText("Ship");
  await frame.getByText("Reset").click();
  await expect(frame.getByRole("status")).toHaveText("Write tests");
  await expect(page.locator("iframe")).toHaveAttribute(
    "sandbox",
    "allow-scripts",
  );
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          document.body.dataset.copied = value;
        },
      },
    }),
  );
  const block = page.locator("[data-command]").first();
  await block.getByText("Copy command").click();
  await expect(block.getByRole("status")).toHaveText("Copied.");
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied",
    (await block.locator("code").textContent())!,
  );
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  const first = page.locator("details:has(.source)").first();
  await first.locator("summary").click();
  await first.getByText("Copy file").click();
  await expect(first.getByRole("status")).toContainText("Text selected");
  expect(
    await first
      .locator("textarea")
      .evaluate((t: HTMLTextAreaElement) =>
        t.value.slice(t.selectionStart, t.selectionEnd),
      ),
  ).toEqual(await first.locator("code").textContent());
  await accessible(page);
});
async function generate(page: Page, name: string) {
  await page.locator('[name="slug"]').fill(name);
  await page.getByText("Generate ZIP").click();
  await expect(page.locator("#progress")).toContainText("SHA-256", {
    timeout: 12000,
  });
  const waiting = page.waitForEvent("download");
  await page.locator("#save").click();
  const bytes = readFileSync(await (await waiting).path());
  await expect(page.locator("#progress")).toContainText(sha(bytes));
  return bytes;
}
test("matches canonical bytes in Chromium and Firefox and aborts on corrupt sources", async ({
  page,
}) => {
  await page.goto(site + "wizard/");
  await accessible(page);
  const canonical = readFileSync(downloads + "taskflow-0.1.0.zip");
  expect(sha(await generate(page, "taskflow"))).toBe(sha(canonical));
  const named = await generate(page, "atlas-board");
  expect(sha(named)).not.toBe(sha(canonical));
  const other = await firefox.launch();
  try {
    const tab = await other.newPage();
    await tab.goto(site + "wizard/");
    expect(sha(await generate(tab, "taskflow"))).toBe(sha(canonical));
    expect(sha(await generate(tab, "atlas-board"))).toBe(sha(named));
  } finally {
    await other.close();
  }
  await page.route("**/pack.json", async (route) => {
    const contents = JSON.parse(readFileSync(downloads + "pack.json", "utf8"));
    contents[0] += "changed";
    await route.fulfill({ json: contents });
  });
  await page.getByText("Generate ZIP").click();
  await expect(page.locator("#progress")).toContainText("Invalid source");
  await expect(page.locator("#save")).toBeHidden();
  await page.unroute("**/pack.json");
  await page.evaluate(() => {
    document.querySelector<HTMLButtonElement>("#assemble button")!.click();
    document.querySelector<HTMLButtonElement>("#cancel")!.click();
  });
  await expect(page.locator("#progress")).toContainText("Cancelled");
  expect(sha(await generate(page, "atlas-board"))).toBe(sha(named));
});
